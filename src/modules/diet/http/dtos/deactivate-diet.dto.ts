import { IsString, IsUUID } from "class-validator"

export class DeactivateDietRequestParamDto {
  @IsString()
  @IsUUID()
  dietId!: string
}
