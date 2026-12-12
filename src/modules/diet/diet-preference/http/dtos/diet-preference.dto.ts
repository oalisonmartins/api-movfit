import type { DietType } from "../../domain/enums/diet-type.enum"
import type { DietPreferenceHttpOutput } from "../presenters/diet-preference.presenter"

export class DietPreferenceDto implements DietPreferenceHttpOutput {
  id!: string
  allergies!: string[]
  dietType!: DietType
  mealsPerDay!: number
  restrictions!: string[]
  createdAt!: Date
  updatedAt!: Date
}
