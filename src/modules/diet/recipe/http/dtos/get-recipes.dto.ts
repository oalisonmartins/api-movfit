import { Transform } from "class-transformer"
import { IsBoolean, IsOptional } from "class-validator"
import { PaginationRequestDto, PaginationResponseDto } from "src/shared/dtos/pagination-request.dto"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { GetRecipesInput } from "../../application/types/get-recipes.type"
import { RecipeHttpDto } from "./recipe-http.dto"

export class GetRecipesRequestQueryDto extends PaginationRequestDto implements GetRecipesInput {
  /** `true` lista apenas as receitas arquivadas; por padrão, apenas as não arquivadas. */
  @IsOptional()
  @Transform(({ value }) => (value === "true" ? true : value === "false" ? false : value))
  @IsBoolean()
  isArchived?: boolean
}

export class GetRecipesResponseDto {
  unitSystem!: UnitSystem
  recipes!: RecipeHttpDto[]
  pagination!: PaginationResponseDto
}
