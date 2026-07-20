import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import { DietPreferenceHttpResponse } from "../../http/presenters/diet-preference.presenter"

export interface CreateDietPreferenceRequest {
  goal: DietGoal
  allergies?: string[]
  restrictions?: string[]
  dietType: DietType
  mealsPerDay: number
  generationType: GenerationType
}

export interface CreateDietPreferenceResponse {
  dietPreference: DietPreferenceHttpResponse
}
