import { Type } from "class-transformer"
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min, MinLength, ValidateNested } from "class-validator"
import { CreateDietMealInput } from "../../application/types/create-diet.type"
import { DietMealRecipe } from "./diet-meal-recipe.dto"
import { MealFood } from "./meal-food.dto"

const ONE_DAY_IN_SECONDS = 86_399 as const

export class DietMeal implements CreateDietMealInput {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string

  @IsInt()
  @Type(() => Number)
  @Min(0)
  @Max(ONE_DAY_IN_SECONDS)
  scheduledTimeInSeconds: number

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MealFood)
  foods: MealFood[]

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DietMealRecipe)
  recipes?: DietMealRecipe[]
}
