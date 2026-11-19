import { Type } from "class-transformer"
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
  ValidateNested,
} from "class-validator"
import { MealFood } from "src/modules/diet/http/dtos/meal-food.dto"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { CreateRecipeInput } from "../../application/types/create-recipe.type"
import { RecipeHttpDto } from "./recipe-http.dto"

export class CreateRecipeRequestDto implements CreateRecipeInput {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string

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

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MealFood)
  ingredientFoods: MealFood[]
}

export class CreateRecipeResponseDto {
  unitSystem: UnitSystem
  recipe: RecipeHttpDto
}
