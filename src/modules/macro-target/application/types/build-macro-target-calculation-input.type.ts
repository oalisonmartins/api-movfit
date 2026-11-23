import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import type { MacroTargetSettings } from "../../domain/entities/macro-target-settings.entity"
import type { MacroTargetContext } from "../../domain/repositories/types/macro-target-context.type"
import type { MacroTargetCalculationInput } from "./macro-target-calculation.type"

export interface BuildMacroTargetCalculationInput {
  profile: Profile
  workoutPreference: WorkoutPreference
  context: MacroTargetContext
  settings: MacroTargetSettings
  today: Date
  age: number
}

export interface BuiltMacroTargetCalculationInput {
  calculationInput: MacroTargetCalculationInput
  hasBodyFatPercentage: boolean
  hasDailySteps: boolean
}
