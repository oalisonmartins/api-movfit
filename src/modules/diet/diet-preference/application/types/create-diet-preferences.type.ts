import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"

export interface CreateDietPreferencesRequest {
  goal: DietGoal
  allergies?: string[]
  restrictions?: string[]
  dietType: DietType
  mealsPerDay: number
  generationType: GenerationType
}

export interface CreateDietPreferencesResponse {
  dietPreferences: DietPreference
}
