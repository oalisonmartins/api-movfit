import { IsBoolean, IsOptional } from "class-validator"
import { TransformBooleanQuery } from "src/common/decorators/transform-boolean-query.decorator"
import { GetDietsOutput } from "../../application/types/get-diets.type"
import { DietDto } from "./diet.dto"

export class GetDietsQueryDto {
  @IsOptional()
  @IsBoolean()
  @TransformBooleanQuery()
  isActive?: boolean
}

export class GetDietsResponseDto implements GetDietsOutput {
  diets: DietDto[]
}
