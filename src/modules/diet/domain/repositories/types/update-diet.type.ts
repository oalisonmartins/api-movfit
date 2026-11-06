import { DietMealInput } from "./diet-meal.type"
import { DietTotalMacrosInput } from "./diet-total-macros.type"

export interface UpdateDietInput extends DietTotalMacrosInput {
  name?: string
  meals: DietMealInput[]
}
