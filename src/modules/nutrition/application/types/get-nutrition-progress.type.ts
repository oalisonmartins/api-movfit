import type { NutritionLog } from "generated/prisma/client"
import type { DailyMacroTarget } from "src/modules/macro-target/application/types/macro-target-service.type"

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
