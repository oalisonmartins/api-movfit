import { IsString, IsUUID } from "class-validator"
import { DietMealRecipe } from "src/modules/diet/http/dtos/diet-meal-recipe.dto"
import { MealRecipeDto } from "./meal-recipe.dto"

export class CreateMealRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  mealId!: string
}

export class CreateMealRecipeRequestDto extends DietMealRecipe {}

export class CreateMealRecipeResponseDto {
  mealRecipe!: MealRecipeDto
}
