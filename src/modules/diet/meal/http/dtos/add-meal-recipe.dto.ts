import { IsString, IsUUID } from "class-validator"
import { DietMealRecipe } from "src/modules/diet/http/dtos/diet-meal-recipe.dto"
import { MealRecipeHttpDto } from "./meal-recipe-http.dto"

export class AddMealRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  mealId!: string
}

export class AddMealRecipeRequestDto extends DietMealRecipe {}

export class AddMealRecipeResponseDto {
  mealRecipe!: MealRecipeHttpDto
}
