import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { CreateImageUploadUrlUseCase } from "../application/use-cases/create-image-upload-url.use-case"
import { CreateImageUploadUrlRequestDto, CreateImageUploadUrlResponseDto } from "./dtos/create-image-upload-url.dto"
import { ImageUploadPresenter } from "./presenters/image-upload.presenter"

@Controller()
export class UploadController {
  constructor(private readonly createImageUploadUrlUseCase: CreateImageUploadUrlUseCase) {}

  @Throttle({ heavy: { ttl: 60000, limit: 20 } })
  @ApiOperation({
    summary: "Gera uma URL assinada para enviar uma imagem direto ao bucket",
    description:
      "O app faz PUT do arquivo em uploadUrl com os headers devolvidos, dentro de 5 minutos, e depois usa publicUrl (ex.: coverImageUrl da receita).",
  })
  @ApiCreatedResponse({ type: CreateImageUploadUrlResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "IMAGE_TOO_LARGE", "UNSUPPORTED_IMAGE_TYPE"],
    500: ["IMAGE_STORAGE_NOT_CONFIGURED"],
  })
  @Post("uploads/images")
  async createImageUploadUrl(
    @Body() requestDto: CreateImageUploadUrlRequestDto,
  ): Promise<CreateImageUploadUrlResponseDto> {
    const imageUpload = await this.createImageUploadUrlUseCase.execute({
      contentType: requestDto.contentType,
      sizeInBytes: requestDto.sizeInBytes,
    })

    return { imageUpload: ImageUploadPresenter.toHttp(imageUpload) }
  }
}
