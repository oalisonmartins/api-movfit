import type { DietTotalMacrosInput } from "./diet-total-macros.type"
import type { MealFoodInput } from "./meal-food.type"

/** Novas quantidades dos alimentos já existentes em cada refeição (identificada pelo nome, único na dieta). */
export interface UpdateDietPortionsInput extends DietTotalMacrosInput {
  meals: {
    name: string
    foods: MealFoodInput[]
  }[]
}
