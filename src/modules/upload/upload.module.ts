import { Module } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CreateImageUploadUrlUseCase } from "./application/use-cases/create-image-upload-url.use-case"
import { ImageStorage } from "./domain/contracts/image-storage.contract"
import { UploadController } from "./http/upload.controller"
import { S3ImageStorage } from "./infra/providers/s3-image-storage.provider"

@Module({
  controllers: [UploadController],
  providers: [
    RequestContextService,
    CreateImageUploadUrlUseCase,
    {
      provide: ImageStorage,
      useClass: S3ImageStorage,
    },
  ],
  exports: [ImageStorage],
})
export class UploadModule {}
