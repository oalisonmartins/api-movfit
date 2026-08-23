import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import { DietPreferenceHttpOutput } from "../../http/presenters/diet-preference.presenter"

export interface CreateDietPreferenceInput {
  goal: DietGoal
  dietType: DietType
  mealsPerDay: number
  generationType: GenerationType
  allergies?: string[]
  restrictions?: string[]
}

export interface CreateDietPreferenceOutput {
  dietPreference: DietPreferenceHttpOutput
}
