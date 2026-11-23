import { NutritionProgressHttpOutput } from "../../nutrition-log/http/presenters/nutrition-progress.presenter"

export interface GetNutritionProgressInput {
  date: Date
}

/** Tipo do dia usado na meta quando as metas por dia (treino/descanso) estão ativadas. */
export type NutritionDayType = "TRAINING" | "REST"

export interface GetNutritionProgressOutput {
  nutritionProgress: NutritionProgressHttpOutput
  dayType: NutritionDayType | null
}
