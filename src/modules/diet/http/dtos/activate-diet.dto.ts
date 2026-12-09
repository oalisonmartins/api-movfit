import { IsString, IsUUID } from "class-validator"

export class ActivateDietRequestParamDto {
  @IsString()
  @IsUUID()
  dietId!: string
}
