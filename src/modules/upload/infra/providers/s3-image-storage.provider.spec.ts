import { DeleteObjectsCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3"
import type { ConfigService } from "@nestjs/config"
import { ImageStorageNotConfiguredError } from "../../application/errors/image-storage-not-configured.error"
import { S3ImageStorage } from "./s3-image-storage.provider"

const settings: Record<string, string> = {
  AWS_ENDPOINT_URL_S3: "https://storage.example.neon.tech/",
  AWS_REGION: "aws-us-east-2",
  AWS_ACCESS_KEY_ID: "test-access-key",
  AWS_SECRET_ACCESS_KEY: "test-secret-key",
}

const makeSut = (overrides: Record<string, string | undefined> = {}) => {
  const values = { ...settings, ...overrides }
  const configService = { get: jest.fn((key: string) => values[key]) } as unknown as ConfigService

  return new S3ImageStorage(configService)
}

describe("S3ImageStorage", () => {
  it("signs a put url for the key with the content type and length", async () => {
    const sut = makeSut()

    const output = await sut.createUploadUrl({
      key: "users/user-1/recipes/image.jpg",
      contentType: "image/jpeg",
      sizeInBytes: 2048,
    })

    const uploadUrl = new URL(output.uploadUrl)
    expect(uploadUrl.host).toBe("storage.example.neon.tech")
    expect(uploadUrl.pathname).toBe("/uploads/users/user-1/recipes/image.jpg")
    expect(uploadUrl.searchParams.get("X-Amz-Expires")).toBe("300")
    expect(uploadUrl.searchParams.get("X-Amz-SignedHeaders")).toContain("content-length")
    expect(uploadUrl.searchParams.get("X-Amz-SignedHeaders")).toContain("content-type")
    expect(output.publicUrl).toBe("https://storage.example.neon.tech/uploads/users/user-1/recipes/image.jpg")
    expect(output.expiresAt.getTime()).toBeGreaterThan(Date.now())
  })

  it("throws when the storage is not configured", async () => {
    const sut = makeSut({ AWS_ACCESS_KEY_ID: undefined })

    await expect(
      sut.createUploadUrl({ key: "users/user-1/recipes/image.jpg", contentType: "image/jpeg", sizeInBytes: 1 }),
    ).rejects.toBeInstanceOf(ImageStorageNotConfiguredError)
  })

  it("extracts the key only from urls under the public base url", () => {
    const sut = makeSut()

    expect(
      sut.extractKeyFromPublicUrl("https://storage.example.neon.tech/uploads/users/user-1/recipes/image.jpg"),
    ).toBe("users/user-1/recipes/image.jpg")
    expect(sut.extractKeyFromPublicUrl("https://cdn.other.com/image.jpg")).toBeNull()
  })

  it("uses the configured public base url when provided", async () => {
    const sut = makeSut({ IMAGE_STORAGE_PUBLIC_BASE_URL: "https://images.example.com/" })

    const output = await sut.createUploadUrl({ key: "users/u/a.jpg", contentType: "image/jpeg", sizeInBytes: 1 })

    expect(output.publicUrl).toBe("https://images.example.com/users/u/a.jpg")
    expect(sut.extractKeyFromPublicUrl("https://images.example.com/users/u/a.jpg")).toBe("users/u/a.jpg")
  })

  describe("orphan cleanup", () => {
    afterEach(() => {
      jest.restoreAllMocks()
    })

    it("reports whether the storage is configured", () => {
      expect(makeSut().isConfigured()).toBe(true)
      expect(makeSut({ AWS_ACCESS_KEY_ID: undefined }).isConfigured()).toBe(false)
    })

    it("lists keys older than the limit across pages", async () => {
      const sendSpy = jest
        .spyOn(S3Client.prototype, "send")
        .mockImplementationOnce(async () => ({
          Contents: [
            { Key: "users/1/recipes/old.jpg", LastModified: new Date("2026-11-01T00:00:00.000Z") },
            { Key: "users/1/recipes/new.jpg", LastModified: new Date("2026-11-21T00:00:00.000Z") },
          ],
          IsTruncated: true,
          NextContinuationToken: "next-page",
        }))
        .mockImplementationOnce(async () => ({
          Contents: [{ Key: "users/2/recipes/old.jpg", LastModified: new Date("2026-11-02T00:00:00.000Z") }],
          IsTruncated: false,
        }))

      const keys = await makeSut().listKeys({ prefix: "users/", modifiedBefore: new Date("2026-11-19T00:00:00.000Z") })

      expect(keys).toEqual(["users/1/recipes/old.jpg", "users/2/recipes/old.jpg"])
      const secondCommand = sendSpy.mock.calls[1][0]
      expect(secondCommand).toBeInstanceOf(ListObjectsV2Command)
      expect(secondCommand.input).toMatchObject({
        Bucket: "uploads",
        Prefix: "users/",
        ContinuationToken: "next-page",
      })
    })

    it("deletes keys in a single request", async () => {
      const sendSpy = jest.spyOn(S3Client.prototype, "send").mockImplementation(async () => ({}))

      await makeSut().deleteKeys(["users/1/recipes/old.jpg"])

      const command = sendSpy.mock.calls[0][0]
      expect(command).toBeInstanceOf(DeleteObjectsCommand)
      expect(command.input).toMatchObject({
        Bucket: "uploads",
        Delete: { Objects: [{ Key: "users/1/recipes/old.jpg" }], Quiet: true },
      })
    })
  })
})
