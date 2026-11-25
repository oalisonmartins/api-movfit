import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { toGrams } from "src/shared/utils/to-grams.util"
import type { DietMealDraftInput } from "../../../application/types/create-diet.type"
import type { PlanDietMealInput } from "../types/plan-diet.type"

/** Converte as refeições enviadas pelo app (quantidades no sistema do perfil, opcionais) na entrada do planejador. */
export const toPlanDietMeals = (meals: readonly DietMealDraftInput[], unitSystem: UnitSystem): PlanDietMealInput[] =>
  meals.map(meal => ({
    name: meal.name,
    scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
    foods: meal.foods.map(food => ({
      foodId: food.foodId,
      lockedGrams: food.amount === undefined ? null : toGrams(food.amount, unitSystem),
      currentGrams:
        food.amount === undefined && food.currentAmount !== undefined ? toGrams(food.currentAmount, unitSystem) : null,
    })),
    recipes: (meal.recipes ?? []).map(recipe => ({
      recipeId: recipe.recipeId,
      ingredientFoods: recipe.ingredientFoods?.map(ingredient => ({
        foodId: ingredient.foodId,
        amountInGrams: toGrams(ingredient.amount, unitSystem),
      })),
    })),
  }))
