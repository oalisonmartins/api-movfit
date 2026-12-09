import type { DailyMacroTarget } from "src/modules/macro-target/application/types/macro-target-service.type"
import type { NutritionLog } from "../../nutrition-log/domain/entities/nutrition-log.entity"

export interface GetNutritionProgressInput {
  date: Date
}

export type NutritionDayType = "TRAINING" | "REST"

export interface GetNutritionProgressOutput {
  nutritionLog: NutritionLog
  macroTarget: DailyMacroTarget
  dayType: NutritionDayType | null
}
