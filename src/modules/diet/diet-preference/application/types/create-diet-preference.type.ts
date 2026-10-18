import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { DietPreferenceHttpOutput } from "../../http/presenters/diet-preference.presenter"

export interface CreateDietPreferenceInput {
  dietType: DietType
  mealsPerDay: number
  allergies?: string[]
  restrictions?: string[]
}

export interface CreateDietPreferenceOutput {
  dietPreference: DietPreferenceHttpOutput
}
