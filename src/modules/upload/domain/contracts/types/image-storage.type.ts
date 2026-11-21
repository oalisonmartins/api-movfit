export interface CreateImageUploadUrlInput {
  key: string
  contentType: string
  sizeInBytes: number
}

export interface ImageUploadUrl {
  uploadUrl: string
  publicUrl: string
  expiresAt: Date
}

export interface ListStoredImagesInput {
  prefix: string
  modifiedBefore: Date
}
