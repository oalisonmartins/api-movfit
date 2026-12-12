import type { DietPreference } from "../../domain/entities/diet-preference.entity"
import type { DietType } from "../../domain/enums/diet-type.enum"

export interface UpdateDietPreferenceInput {
  dietType?: DietType
  mealsPerDay?: number
  allergies?: string[]
  restrictions?: string[]
}

export interface UpdateDietPreferenceOutput {
  dietPreference: DietPreference
}
