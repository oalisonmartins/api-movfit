import { IsString, IsUUID } from "class-validator"
import { DietHttpDto } from "./diet-http.dto"

export class GetDietRequestParamDto {
  @IsString()
  @IsUUID()
  dietId!: string
}

export class GetDietResponseDto {
  diet!: DietHttpDto
}
