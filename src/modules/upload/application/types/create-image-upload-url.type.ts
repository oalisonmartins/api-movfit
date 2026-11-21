export interface CreateImageUploadUrlUseCaseInput {
  contentType: string
  sizeInBytes: number
}

export interface CreateImageUploadUrlOutput {
  uploadUrl: string
  publicUrl: string
  expiresAt: Date
  headers: Record<string, string>
}
