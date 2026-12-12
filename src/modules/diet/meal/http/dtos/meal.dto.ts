import type { MealHttpOutput } from "../presenters/meal.presenter"
import { MealFoodDto } from "./meal-food.dto"
import { MealRecipeDto } from "./meal-recipe.dto"

export class MealDto implements MealHttpOutput {
  id!: string
  name!: string
  scheduledTimeInSeconds!: number
  foods!: MealFoodDto[]
  recipes!: MealRecipeDto[]
}
