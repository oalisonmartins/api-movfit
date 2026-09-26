import { Type } from "class-transformer"
import { IsDate } from "class-validator"
import {
  GetNutritionProgressInput,
  GetNutritionProgressOutput,
} from "src/modules/nutrition/application/types/get-nutrition-progress.type"

export class GetNutritionProgressRequestDto implements GetNutritionProgressInput {
  @IsDate()
  @Type(() => Date)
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
