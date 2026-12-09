import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsNotEmpty, IsString, Min } from "class-validator"
import type { ImageUploadHttpOutput } from "../presenters/image-upload.presenter"

export class CreateImageUploadUrlRequestDto {
  @ApiProperty({ example: "image/jpeg", description: "image/jpeg, image/png ou image/webp" })
  @IsString()
  @IsNotEmpty()
  contentType!: string

  @ApiProperty({ example: 348120, description: "Tamanho exato do arquivo, até 5 MB" })
  @IsInt()
  @Min(1)
  sizeInBytes!: number
}

export class ImageUploadHttpDto implements ImageUploadHttpOutput {
  @ApiProperty({ enum: ["PUT"] })
  method!: "PUT"

  uploadUrl!: string

  @ApiProperty({
    type: "object",
    additionalProperties: { type: "string" },
    example: { "Content-Type": "image/jpeg", "Content-Length": "348120" },
  })
  headers!: Record<string, string>

  publicUrl!: string
  expiresAt!: string
}

export class CreateImageUploadUrlResponseDto {
  imageUpload!: ImageUploadHttpDto
}
