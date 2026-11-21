import type { ImageStorage } from "../../domain/contracts/image-storage.contract"
import { UploadedImageNotOwnedError } from "../errors/uploaded-image-not-owned.error"

interface AssertUploadedImageBelongsToUserInput {
  imageUrl: string | null | undefined
  userId: string
  imageStorage: ImageStorage
}

export const assertUploadedImageBelongsToUser = ({
  imageUrl,
  userId,
  imageStorage,
}: AssertUploadedImageBelongsToUserInput): void => {
  if (!imageUrl) return

  const key = imageStorage.extractKeyFromPublicUrl(imageUrl)

  if (key === null) return

  if (!key.startsWith(`users/${userId}/`) || key.includes("..")) {
    throw new UploadedImageNotOwnedError()
  }
}
