import type { ImageStorage } from "../../domain/contracts/image-storage.contract"
import { UploadedImageNotOwnedError } from "../errors/uploaded-image-not-owned.error"

interface AssertUploadedImageBelongsToUserInput {
  imageUrl: string | null | undefined
  userId: string
  imageStorage: ImageStorage
  currentImageUrl?: string | null
}

export const assertUploadedImageBelongsToUser = ({
  imageUrl,
  userId,
  imageStorage,
  currentImageUrl,
}: AssertUploadedImageBelongsToUserInput): void => {
  if (!imageUrl || imageUrl === currentImageUrl) return

  const key = imageStorage.extractKeyFromPublicUrl(imageUrl)

  if (key === null || !key.startsWith(`users/${userId}/`) || key.includes("..")) {
    throw new UploadedImageNotOwnedError()
  }
}
