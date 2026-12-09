import { IsString, IsUUID } from "class-validator"

export class DeleteRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  recipeId!: string
}
