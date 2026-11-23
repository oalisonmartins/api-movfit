import type { ReproductiveStatus } from "src/modules/health-profile/domain/enums/reproductive-status.enum"
import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import type { SweatLevel } from "src/modules/profile/domain/enums/sweat-level.enum"
import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"

export interface CalculateHydrationGoalInput {
  age: number
  biologicalSex: BiologicalSex
  weightInKg: number
  heightInCm: number
  sweatLevel: SweatLevel | null
  trainingStyle: TrainingStyle | null
  /** Minutos de treino do dia (0 em dia de descanso). */
  trainingMinutes: number
  reproductiveStatus: ReproductiveStatus
  fluidRestrictionInMl: number | null
  /** Ajuste de clima já resolvido para o dia; `null` quando ainda não há clima (ou sem localização). */
  climateAdjustmentInMl: number | null
}

export interface HydrationGoalBreakdown {
  dailyGoalInMl: number
  baseGoalInMl: number
  trainingAdjustmentInMl: number
  reproductiveAdjustmentInMl: number
  climateAdjustmentInMl: number | null
}
