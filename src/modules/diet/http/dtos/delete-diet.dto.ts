import { IsString, IsUUID } from "class-validator"

export class DeleteDietRequestParamDto {
  @IsString()
  @IsUUID()
  dietId!: string
}
