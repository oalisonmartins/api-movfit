import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { MealKind } from "../../domain/enums/meal-kind.enum"

const SNACK_CATEGORIES: FoodCategory[] = ["FRUITS", "DAIRY", "NUTS_AND_SEEDS", "CEREALS_AND_GRAINS", "EGGS"]
const MAIN_MEAL_CATEGORIES: FoodCategory[] = [
  "MEATS",
  "FISH_AND_SEAFOOD",
  "EGGS",
  "LEGUMES",
  "CEREALS_AND_GRAINS",
  "VEGETABLES",
  "FATS_AND_OILS",
]

/** Grupos de alimento que combinam com cada tipo de refeição (arroz e feijão no almoço, fruta e iogurte no lanche). */
const SUGGESTIBLE_CATEGORIES_BY_MEAL_KIND: Record<MealKind, FoodCategory[]> = {
  BREAKFAST: ["DAIRY", "FRUITS", "CEREALS_AND_GRAINS", "EGGS", "NUTS_AND_SEEDS"],
  MORNING_SNACK: SNACK_CATEGORIES,
  LUNCH: MAIN_MEAL_CATEGORIES,
  AFTERNOON_SNACK: SNACK_CATEGORIES,
  DINNER: MAIN_MEAL_CATEGORIES,
  SUPPER: ["DAIRY", "FRUITS", "NUTS_AND_SEEDS", "EGGS"],
}

export const resolveSuggestibleCategories = (mealKind: MealKind): FoodCategory[] =>
  SUGGESTIBLE_CATEGORIES_BY_MEAL_KIND[mealKind]
