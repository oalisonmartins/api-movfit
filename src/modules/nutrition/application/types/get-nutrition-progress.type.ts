import type { DailyMacroTarget } from "src/modules/macro-target/application/types/macro-target-service.type"
import type { NutritionLog } from "../../nutrition-log/domain/entities/nutrition-log.entity"

export interface GetNutritionProgressInput {
  date: Date
}

/** Tipo do dia usado na meta quando as metas por dia (treino/descanso) estão ativadas. */
export type NutritionDayType = "TRAINING" | "REST"

export interface GetNutritionProgressOutput {
  nutritionLog: NutritionLog
  /** Meta já resolvida para o dia pedido. */
  macroTarget: DailyMacroTarget
  dayType: NutritionDayType | null
}
