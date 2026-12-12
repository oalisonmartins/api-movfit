import { DietMealInput } from "./diet-meal.type"
import { DietTotalMacrosInput } from "./diet-total-macros.type"

interface UpdateDietMealsInput extends DietTotalMacrosInput {
  meals: DietMealInput[]
}

// Meals and totals change together: the totals are derived from the meals.
export type UpdateDietInput = { name?: string } & (UpdateDietMealsInput | { meals?: undefined })
