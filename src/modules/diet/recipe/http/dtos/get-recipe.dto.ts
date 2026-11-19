import { IsString, IsUUID } from "class-validator"
import { RecipeHttpDto } from "./recipe-http.dto"

export class GetRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  recipeId: string
}

export class GetRecipeResponseDto {
  recipe: RecipeHttpDto
}
