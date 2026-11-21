import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ImageStorage } from "../../domain/contracts/image-storage.contract"
import { ImageTooLargeError } from "../errors/image-too-large.error"
import { UnsupportedImageTypeError } from "../errors/unsupported-image-type.error"
import { CreateImageUploadUrlUseCase } from "./create-image-upload-url.use-case"

const USER_ID = "user-1"
const expiresAt = new Date("2026-11-21T12:05:00.000Z")

const makeSut = async () => {
  const imageStorage = {
    createUploadUrl: jest.fn().mockImplementation(async ({ key }: { key: string }) => ({
      uploadUrl: `https://bucket.example.com/${key}?signature=abc`,
      publicUrl: `https://images.example.com/${key}`,
      expiresAt,
    })),
    extractKeyFromPublicUrl: jest.fn(),
  }

  const module = await Test.createTestingModule({
    providers: [
      CreateImageUploadUrlUseCase,
      { provide: ImageStorage, useValue: imageStorage },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(CreateImageUploadUrlUseCase), imageStorage }
}

describe("CreateImageUploadUrlUseCase", () => {
  it("creates an upload url under the user recipes folder", async () => {
    const { sut, imageStorage } = await makeSut()

    const output = await sut.execute({ contentType: "IMAGE/JPEG", sizeInBytes: 1024 })

    const [{ key, contentType, sizeInBytes }] = imageStorage.createUploadUrl.mock.calls[0]
    expect(key).toMatch(/^users\/user-1\/recipes\/[0-9a-f-]{36}\.jpg$/)
    expect(contentType).toBe("image/jpeg")
    expect(sizeInBytes).toBe(1024)
    expect(output.publicUrl).toBe(`https://images.example.com/${key}`)
    expect(output.expiresAt).toBe(expiresAt)
    expect(output.headers).toEqual({ "Content-Type": "image/jpeg", "Content-Length": "1024" })
  })

  it("uses the extension of each accepted type", async () => {
    const { sut, imageStorage } = await makeSut()

    await sut.execute({ contentType: "image/png", sizeInBytes: 10 })
    await sut.execute({ contentType: "image/webp", sizeInBytes: 10 })

    expect(imageStorage.createUploadUrl.mock.calls[0][0].key).toMatch(/\.png$/)
    expect(imageStorage.createUploadUrl.mock.calls[1][0].key).toMatch(/\.webp$/)
  })

  it("rejects unsupported image types", async () => {
    const { sut, imageStorage } = await makeSut()

    await expect(sut.execute({ contentType: "image/gif", sizeInBytes: 10 })).rejects.toBeInstanceOf(
      UnsupportedImageTypeError,
    )
    expect(imageStorage.createUploadUrl).not.toHaveBeenCalled()
  })

  it("rejects images larger than 5 MB", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute({ contentType: "image/png", sizeInBytes: 5 * 1024 * 1024 + 1 })).rejects.toBeInstanceOf(
      ImageTooLargeError,
    )
  })
})
