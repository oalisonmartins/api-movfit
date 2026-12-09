import { MealHttpOutput } from "../presenters/meal.presenter"
import { MealFoodHttpDto } from "./meal-food-http.dto"
import { MealRecipeHttpDto } from "./meal-recipe-http.dto"

export class MealHttpDto implements MealHttpOutput {
  id!: string
  name!: string
  scheduledTimeInSeconds!: number
  foods!: MealFoodHttpDto[]
  recipes!: MealRecipeHttpDto[]
}
