import { IsDate } from "class-validator"
import { TransformDate } from "src/http/decorators/transform-date.decorator"
import {
  GetNutritionProgressInput,
  GetNutritionProgressOutput,
} from "src/modules/nutrition/application/types/get-nutrition-progress.type"

export class GetNutritionProgressRequestDto implements GetNutritionProgressInput {
  @IsDate()
  @TransformDate()
  date: Date
}

export class GetNutritionProgressResponseDto implements GetNutritionProgressOutput {
  nutritionProgress: {
    key: string
    label: string
    unit: string
    target: number
    consumed: number
    progress: number
  }[]
}
