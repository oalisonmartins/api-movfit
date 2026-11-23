import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import type { MacroTargetSettings } from "../../domain/entities/macro-target-settings.entity"
import type { MacroTargetCalculation } from "./macro-target-calculation.type"
import type { MacroTargetConfidence } from "./macro-target-confidence.type"

export interface GetOrCalculateMacroTargetInput {
  userId: string
  profile: Profile
  workoutPreference: WorkoutPreference
}

export interface CalculateMacroTargetForUserInput extends GetOrCalculateMacroTargetInput {
  /** Simula a meta com outra calibração (prévia de sugestão); ausente, usa a calibração salva. */
  calibrationAdjustmentInKcal?: number
}

export interface DailyMacroTarget {
  id: string
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number
  addedSugarsInGrams: number
  totalSugarsInGrams: number
}

export interface StoredMacroTarget extends DailyMacroTarget {
  trainingDayCalorieDelta: number
  restDayCalorieDelta: number
}

export interface MacroTargetForUser {
  calculation: MacroTargetCalculation
  confidence: MacroTargetConfidence
  settings: MacroTargetSettings
}

export interface GetOrCalculateMacroTargetOutput extends MacroTargetForUser {
  macroTarget: StoredMacroTarget
}
