import type { CreateImageUploadUrlInput, ImageUploadUrl, ListStoredImagesInput } from "./types/image-storage.type"

export abstract class ImageStorage {
  abstract createUploadUrl(input: CreateImageUploadUrlInput): Promise<ImageUploadUrl>
  abstract extractKeyFromPublicUrl(publicUrl: string): string | null
  abstract isConfigured(): boolean
  abstract listKeys(input: ListStoredImagesInput): Promise<string[]>
  abstract deleteKeys(keys: string[]): Promise<void>
}
