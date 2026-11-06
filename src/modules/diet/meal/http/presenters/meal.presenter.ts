import { Meal } from "../../domain/entities/meal.entity"

export type MealHttpOutput = ReturnType<typeof MealPresenter.toHttp>

export class MealPresenter {
  static toHttp(meal: Meal) {
    return {
      id: meal.id,
      name: meal.name,
      scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
      foods: meal.foods.map(food => ({
        foodId: food.foodId,
        name: food.name,
        amountInGrams: food.amountInGrams,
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
