import type { DietTotalMacrosInput } from "./diet-total-macros.type"
import type { MealFoodInput } from "./meal-food.type"

export interface UpdateDietPortionsInput extends DietTotalMacrosInput {
  meals: {
    name: string
    foods: MealFoodInput[]
  }[]
}
