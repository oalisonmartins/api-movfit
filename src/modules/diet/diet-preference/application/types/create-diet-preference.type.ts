import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { DietPreference } from "../../domain/entities/diet-preference.entity"

export interface CreateDietPreferenceInput {
  dietType: DietType
  mealsPerDay: number
  allergies?: string[]
  restrictions?: string[]
}

export interface CreateDietPreferenceOutput {
  dietPreference: DietPreference
}
