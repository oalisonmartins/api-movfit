import { IsString, IsUUID } from "class-validator"

export class UnarchiveRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  recipeId!: string
}
