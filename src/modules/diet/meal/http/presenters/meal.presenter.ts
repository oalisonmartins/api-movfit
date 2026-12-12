import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromGrams } from "src/shared/utils/from-grams.util"
import type { Meal } from "../../domain/entities/meal.entity"

interface MealPresenterInput {
  meal: Meal
  unitSystem: UnitSystem
}

export interface MealHttpOutput {
  id: string
  name: string
  scheduledTimeInSeconds: number
  foods: {
    foodId: string
    name: string
    amount: number
    calories: number
    proteinsInGrams: number
    carbohydratesInGrams: number
    fatsInGrams: number
    fibersInGrams: number | null
    addedSugarsInGrams: number | null
    totalSugarsInGrams: number | null
  }[]
  recipes: {
    recipeId: string
    name: string
  }[]
}

export interface MealHttpResponse {
  meal: MealHttpOutput
}

export class MealPresenter {
  static toHttp({ meal, unitSystem }: MealPresenterInput): MealHttpResponse {
    return {
      meal: MealPresenter.toMealHttp({ meal, unitSystem }),
    }
  }

  static toMealHttp({ meal, unitSystem }: MealPresenterInput): MealHttpOutput {
    return {
      id: meal.id,
      name: meal.name,
      scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
      foods: meal.foods.map(food => ({
        foodId: food.foodId,
        name: food.name,
        amount: fromGrams(food.amountInGrams, unitSystem),
        calories: food.calories,
        proteinsInGrams: food.proteinsInGrams,
        carbohydratesInGrams: food.carbohydratesInGrams,
        fatsInGrams: food.fatsInGrams,
        fibersInGrams: food.fibersInGrams,
        addedSugarsInGrams: food.addedSugarsInGrams,
        totalSugarsInGrams: food.totalSugarsInGrams,
      })),
      recipes: meal.recipes.map(recipe => ({
        recipeId: recipe.recipeId,
        name: recipe.name,
      })),
    }
  }
}
