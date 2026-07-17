import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import type { DietGoal } from "../../../diet/domain/enums/diet-goal.enum"
import type { GenerationType } from "../../../diet/domain/enums/generation-type.enum"

export interface SetDietPreferencesRequest {
  goal: DietGoal
  allergies?: string[]
  restrictions?: string[]
  dietType: DietType
  mealsPerDay: number
  generationType: GenerationType
}

export interface SetDietPreferencesResponse {
  dietPreferences: DietPreference
}
