import type { ImageStorage } from "../../domain/contracts/image-storage.contract"
import { UploadedImageNotOwnedError } from "../errors/uploaded-image-not-owned.error"
import { assertUploadedImageBelongsToUser } from "./assert-uploaded-image-belongs-to-user.validator"

const PUBLIC_BASE_URL = "https://images.example.com/"

const imageStorage = {
  createUploadUrl: jest.fn(),
  extractKeyFromPublicUrl: (publicUrl: string) =>
    publicUrl.startsWith(PUBLIC_BASE_URL) ? publicUrl.slice(PUBLIC_BASE_URL.length) : null,
} as unknown as ImageStorage

describe("assertUploadedImageBelongsToUser", () => {
  it("accepts empty values", () => {
    expect(() => assertUploadedImageBelongsToUser({ imageUrl: null, userId: "user-1", imageStorage })).not.toThrow()
    expect(() =>
      assertUploadedImageBelongsToUser({ imageUrl: undefined, userId: "user-1", imageStorage }),
    ).not.toThrow()
  })

  it("rejects urls outside the image storage", () => {
    expect(() =>
      assertUploadedImageBelongsToUser({ imageUrl: "https://cdn.other.com/a.jpg", userId: "user-1", imageStorage }),
    ).toThrow(UploadedImageNotOwnedError)
  })

  it("keeps the current image even when it is outside the image storage", () => {
    expect(() =>
      assertUploadedImageBelongsToUser({
        imageUrl: "https://cdn.other.com/a.jpg",
        userId: "user-1",
        imageStorage,
        currentImageUrl: "https://cdn.other.com/a.jpg",
      }),
    ).not.toThrow()
  })

  it("accepts images uploaded by the same user", () => {
    expect(() =>
      assertUploadedImageBelongsToUser({
        imageUrl: `${PUBLIC_BASE_URL}users/user-1/recipes/a.jpg`,
        userId: "user-1",
        imageStorage,
      }),
    ).not.toThrow()
  })

  it("rejects images uploaded by another user", () => {
    expect(() =>
      assertUploadedImageBelongsToUser({
        imageUrl: `${PUBLIC_BASE_URL}users/user-2/recipes/a.jpg`,
        userId: "user-1",
        imageStorage,
      }),
    ).toThrow(UploadedImageNotOwnedError)
    expect(() =>
      assertUploadedImageBelongsToUser({
        imageUrl: `${PUBLIC_BASE_URL}users/user-1/../user-2/recipes/a.jpg`,
        userId: "user-1",
        imageStorage,
      }),
    ).toThrow(UploadedImageNotOwnedError)
  })
})
