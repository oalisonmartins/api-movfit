import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator"
import { MealFood } from "./meal-food.dto"

export class DietMealRecipe {
  @ValidateIf(recipe => !recipe.name && !recipe.ingredientFoods)
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  recipeId?: string

  @ValidateIf(recipe => !recipe.recipeId)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description?: string

  @IsOptional()
  @IsUrl()
  coverImageUrl?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  category?: string

  @ValidateIf(recipe => !recipe.recipeId)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => MealFood)
  ingredientFoods?: MealFood[]
}
