import { IsString, IsUUID } from "class-validator"

export class RemoveMealRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  mealId!: string

  @IsString()
  @IsUUID()
  recipeId!: string
}
