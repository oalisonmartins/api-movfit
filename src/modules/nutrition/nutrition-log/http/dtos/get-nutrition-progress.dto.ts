import { IsDate } from "class-validator"
import { TransformDate } from "src/common/decorators/transform-date.decorator"

export class GetNutritionProgressRequestDto {
  @IsDate()
  @TransformDate()
  date: Date
}
