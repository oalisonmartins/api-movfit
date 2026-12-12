import { IsString, IsUUID } from "class-validator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { RecipeDto } from "./recipe.dto"

export class GetRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  recipeId!: string
}

export class GetRecipeResponseDto {
  unitSystem!: UnitSystem
  recipe!: RecipeDto
}
