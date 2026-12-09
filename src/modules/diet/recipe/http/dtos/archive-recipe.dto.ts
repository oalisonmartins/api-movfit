import { IsString, IsUUID } from "class-validator"

export class ArchiveRecipeRequestParamDto {
  @IsString()
  @IsUUID()
  recipeId!: string
}
