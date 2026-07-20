import { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum"
import { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum"
import { DietType } from "../../domain/enums/diet-type.enum"
import { DietPreferenceHttpResponse } from "../presenters/diet-preference.presenter"

export class DietPreferenceDto implements DietPreferenceHttpResponse {
  id: string
  allergies: string[]
  dietType: DietType
  generationType: GenerationType
  goal: DietGoal
  mealsPerDay: number
  restrictions: string[]
}
