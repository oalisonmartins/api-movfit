import type { CreateImageUploadUrlInput, ImageUploadUrl } from "./types/image-storage.type"

export abstract class ImageStorage {
  abstract createUploadUrl(input: CreateImageUploadUrlInput): Promise<ImageUploadUrl>
  abstract extractKeyFromPublicUrl(publicUrl: string): string | null
}
