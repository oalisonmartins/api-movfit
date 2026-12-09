import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator"
import { DietMealDraftInput } from "../../application/types/create-diet.type"
import { DietMealFood } from "./diet-meal-food.dto"
import { DietMealRecipe } from "./diet-meal-recipe.dto"

const ONE_DAY_IN_SECONDS = 86_399 as const

export class DietMeal implements DietMealDraftInput {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name!: string

  @IsInt()
  @Type(() => Number)
  @Min(0)
  @Max(ONE_DAY_IN_SECONDS)
  scheduledTimeInSeconds!: number

  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => DietMealFood)
  foods!: DietMealFood[]

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => DietMealRecipe)
  recipes?: DietMealRecipe[]
}
