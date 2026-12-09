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
  ValidateNested,
} from "class-validator"
import { MealFood } from "src/modules/diet/http/dtos/meal-food.dto"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { UpdateRecipeInput } from "../../application/types/update-recipe.type"
import { RecipeHttpDto } from "./recipe-http.dto"

export class UpdateRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  recipeId!: string
}

/** Campos opcionais: os ausentes não mudam; `null` limpa os campos anuláveis. */
export class UpdateRecipeRequestDto implements Omit<UpdateRecipeInput, "recipeId"> {
  @IsOptionalNotNull()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description?: string | null

  @IsOptional()
  @IsUrl()
  coverImageUrl?: string | null

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  category?: string | null

  @IsOptionalNotNull()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => MealFood)
  ingredientFoods?: MealFood[]
}

export class UpdateRecipeResponseDto {
  unitSystem!: UnitSystem
  recipe!: RecipeHttpDto
}
