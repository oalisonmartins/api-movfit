import { IsString, IsUUID } from "class-validator"

export class DeleteDietRequestQueryDto {
  @IsString()
  @IsUUID()
  dietId: string
}

export class DeleteDietResponseDto {
  dietId: string
}
