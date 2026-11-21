import { Injectable, Logger } from "@nestjs/common"
import {
  ORPHAN_IMAGE_GRACE_PERIOD_IN_MS,
  ORPHAN_IMAGES_BATCH_SIZE,
  UPLOADED_IMAGES_PREFIX,
} from "../../domain/constants/orphan-image.constant"
import { ImageStorage } from "../../domain/contracts/image-storage.contract"
import { UploadedImageReferenceRepository } from "../../domain/repositories/uploaded-image-reference.repository"

const splitIntoBatches = (keys: string[]) =>
  Array.from({ length: Math.ceil(keys.length / ORPHAN_IMAGES_BATCH_SIZE) }, (_, batchIndex) =>
    keys.slice(batchIndex * ORPHAN_IMAGES_BATCH_SIZE, (batchIndex + 1) * ORPHAN_IMAGES_BATCH_SIZE),
  )

@Injectable()
export class DeleteOrphanImagesUseCase {
  private readonly logger = new Logger(DeleteOrphanImagesUseCase.name)

  constructor(
    private readonly imageStorage: ImageStorage,
    private readonly uploadedImageReferenceRepository: UploadedImageReferenceRepository,
  ) {}

  async execute(now = new Date()): Promise<number> {
    if (!this.imageStorage.isConfigured()) return 0

    const keys = await this.imageStorage.listKeys({
      prefix: UPLOADED_IMAGES_PREFIX,
      modifiedBefore: new Date(now.getTime() - ORPHAN_IMAGE_GRACE_PERIOD_IN_MS),
    })
    let deletedCount = 0

    for (const batch of splitIntoBatches(keys)) {
      const referencedKeys = new Set(await this.uploadedImageReferenceRepository.findReferencedKeys(batch))
      const orphanKeys = batch.filter(key => !referencedKeys.has(key))

      if (orphanKeys.length === 0) continue

      await this.imageStorage.deleteKeys(orphanKeys)
      deletedCount += orphanKeys.length
    }

    if (deletedCount > 0) this.logger.log(`${deletedCount} imagens órfãs removidas do armazenamento.`)

    return deletedCount
  }
}
