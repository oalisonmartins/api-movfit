import type { CreateImageUploadUrlOutput } from "../../application/types/create-image-upload-url.type"

export type ImageUploadHttpOutput = ReturnType<typeof ImageUploadPresenter.toHttp>

export class ImageUploadPresenter {
  static toHttp(imageUpload: CreateImageUploadUrlOutput) {
    return {
      method: "PUT" as const,
      uploadUrl: imageUpload.uploadUrl,
      headers: imageUpload.headers,
      publicUrl: imageUpload.publicUrl,
      expiresAt: imageUpload.expiresAt.toISOString(),
    }
  }
}
