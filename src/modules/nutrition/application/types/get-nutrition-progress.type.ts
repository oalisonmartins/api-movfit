import { NutritionProgressHttpOutput } from "../../nutrition-log/http/presenters/nutrition-progress.presenter"

export interface GetNutritionProgressInput {
  date: Date
}

export interface GetNutritionProgressOutput {
  nutritionProgress: NutritionProgressHttpOutput
}
