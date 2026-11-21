import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CreateImageUploadUrlUseCase } from "./application/use-cases/create-image-upload-url.use-case"
import { DeleteOrphanImagesUseCase } from "./application/use-cases/delete-orphan-images.use-case"
import { ImageStorage } from "./domain/contracts/image-storage.contract"
import { UploadedImageReferenceRepository } from "./domain/repositories/uploaded-image-reference.repository"
import { UploadController } from "./http/upload.controller"
import { OrphanImagesCron } from "./infra/crons/orphan-images.cron"
import { S3ImageStorage } from "./infra/providers/s3-image-storage.provider"
import { PrismaUploadedImageReferenceRepository } from "./infra/repositories/prisma-uploaded-image-reference.repository"

@Module({
  imports: [DatabaseModule],
  controllers: [UploadController],
  providers: [
    RequestContextService,
    CreateImageUploadUrlUseCase,
    DeleteOrphanImagesUseCase,
    OrphanImagesCron,
    {
      provide: ImageStorage,
      useClass: S3ImageStorage,
    },
    {
      provide: UploadedImageReferenceRepository,
      useClass: PrismaUploadedImageReferenceRepository,
    },
  ],
  exports: [ImageStorage],
})
export class UploadModule {}
