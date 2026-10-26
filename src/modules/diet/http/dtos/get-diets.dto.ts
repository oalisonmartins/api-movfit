import { IsBoolean, IsOptional } from "class-validator"
import { TransformBooleanQuery } from "src/http/decorators/transform-boolean-query.decorator"
import { DietHttpDto } from "./diet-http.dto"

export class GetDietsRequestQueryDto {
  @IsOptional()
  @IsBoolean()
  @TransformBooleanQuery()
  isActive?: boolean
}

export class GetDietsResponseDto {
  diets: DietHttpDto[]
}
