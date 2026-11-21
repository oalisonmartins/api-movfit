import { randomUUID } from "node:crypto"
import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { IMAGE_EXTENSIONS_BY_CONTENT_TYPE, MAX_IMAGE_SIZE_IN_BYTES } from "../../domain/constants/image-upload.constant"
import { ImageStorage } from "../../domain/contracts/image-storage.contract"
import { ImageTooLargeError } from "../errors/image-too-large.error"
import { UnsupportedImageTypeError } from "../errors/unsupported-image-type.error"
import type {
  CreateImageUploadUrlOutput,
  CreateImageUploadUrlUseCaseInput,
} from "../types/create-image-upload-url.type"

@Injectable()
export class CreateImageUploadUrlUseCase {
  constructor(
    private readonly imageStorage: ImageStorage,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ contentType, sizeInBytes }: CreateImageUploadUrlUseCaseInput): Promise<CreateImageUploadUrlOutput> {
    const normalizedContentType = contentType.trim().toLowerCase()
    const extension = IMAGE_EXTENSIONS_BY_CONTENT_TYPE[normalizedContentType]

    if (!extension) {
      throw new UnsupportedImageTypeError()
    }

    if (sizeInBytes > MAX_IMAGE_SIZE_IN_BYTES) {
      throw new ImageTooLargeError()
    }

    const userId = this.requestContext.getUserId()

    const imageUploadUrl = await this.imageStorage.createUploadUrl({
      key: `users/${userId}/recipes/${randomUUID()}.${extension}`,
      contentType: normalizedContentType,
      sizeInBytes,
    })

    return {
      ...imageUploadUrl,
      headers: {
        "Content-Type": normalizedContentType,
        "Content-Length": String(sizeInBytes),
      },
    }
  }
}
