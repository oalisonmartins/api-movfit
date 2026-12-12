import { IsString, IsUUID } from "class-validator"

export class DeleteMealRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  mealId!: string

  @IsString()
  @IsUUID()
  recipeId!: string
}
