import { DeleteObjectsCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3"
import type { ConfigService } from "@nestjs/config"
import { ImageStorageNotConfiguredError } from "../../application/errors/image-storage-not-configured.error"
import { S3ImageStorage } from "./s3-image-storage.provider"

const settings: Record<string, string> = {
  IMAGE_STORAGE_ENDPOINT: "https://account-id.r2.cloudflarestorage.com",
  IMAGE_STORAGE_REGION: "auto",
  IMAGE_STORAGE_BUCKET: "movfit-images",
  IMAGE_STORAGE_ACCESS_KEY_ID: "test-access-key",
  IMAGE_STORAGE_SECRET_ACCESS_KEY: "test-secret-key",
  IMAGE_STORAGE_PUBLIC_BASE_URL: "https://images.example.com/",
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
    expect(uploadUrl.host).toBe("movfit-images.account-id.r2.cloudflarestorage.com")
    expect(uploadUrl.pathname).toBe("/users/user-1/recipes/image.jpg")
    expect(uploadUrl.searchParams.get("X-Amz-Expires")).toBe("300")
    expect(uploadUrl.searchParams.get("X-Amz-SignedHeaders")).toContain("content-length")
    expect(uploadUrl.searchParams.get("X-Amz-SignedHeaders")).toContain("content-type")
    expect(output.publicUrl).toBe("https://images.example.com/users/user-1/recipes/image.jpg")
    expect(output.expiresAt.getTime()).toBeGreaterThan(Date.now())
  })

  it("throws when the storage is not configured", async () => {
    const sut = makeSut({ IMAGE_STORAGE_BUCKET: undefined })

    await expect(
      sut.createUploadUrl({ key: "users/user-1/recipes/image.jpg", contentType: "image/jpeg", sizeInBytes: 1 }),
    ).rejects.toBeInstanceOf(ImageStorageNotConfiguredError)
  })

  it("extracts the key only from urls under the public base url", () => {
    const sut = makeSut()

    expect(sut.extractKeyFromPublicUrl("https://images.example.com/users/user-1/recipes/image.jpg")).toBe(
      "users/user-1/recipes/image.jpg",
    )
    expect(sut.extractKeyFromPublicUrl("https://cdn.other.com/image.jpg")).toBeNull()
  })

  describe("orphan cleanup", () => {
    afterEach(() => {
      jest.restoreAllMocks()
    })

    it("reports whether the storage is configured", () => {
      expect(makeSut().isConfigured()).toBe(true)
      expect(makeSut({ IMAGE_STORAGE_BUCKET: undefined }).isConfigured()).toBe(false)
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
        Bucket: "movfit-images",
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
        Bucket: "movfit-images",
        Delete: { Objects: [{ Key: "users/1/recipes/old.jpg" }], Quiet: true },
      })
    })
  })
})
