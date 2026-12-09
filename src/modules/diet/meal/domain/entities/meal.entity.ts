import { NutritionEntry } from "src/modules/nutrition/nutrition-entry/domain/entities/nutrition-entry.entity"
import { MealFood } from "./meal-food.entity"
import { MealRecipe } from "./meal-recipe.entity"

export class Meal {
  id!: string
  name!: string
  scheduledTimeInSeconds!: number
  createdAt!: Date
  updatedAt!: Date
  recipes!: MealRecipe[]
  nutritionEntries!: Omit<NutritionEntry, "mealId">[]
  foods!: MealFood[]
}
