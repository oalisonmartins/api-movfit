import { Type } from "class-transformer"
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator"
import { CreateDietMealRecipeInput } from "../../application/types/create-diet.type"
import { MealFood } from "./meal-food.dto"

export class DietMealRecipe implements CreateDietMealRecipeInput {
  /** Vincula uma receita já existente do usuário. Exclusivo com os campos de criação. */
  @ValidateIf(recipe => !recipe.name && !recipe.ingredientFoods)
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  recipeId?: string

  @ValidateIf(recipe => !recipe.recipeId)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string

  @IsOptional()
  @IsUrl()
  coverImageUrl?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  category?: string

  @ValidateIf(recipe => !recipe.recipeId)
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MealFood)
  ingredientFoods?: MealFood[]
}
