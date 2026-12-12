import { Transform } from "class-transformer"
import { IsBoolean, IsOptional } from "class-validator"
import { PaginationRequestDto, PaginationResponseDto } from "src/shared/dtos/pagination-request.dto"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { RecipeDto } from "./recipe.dto"

export class GetRecipesRequestQueryDto extends PaginationRequestDto {
  @IsOptional()
  @Transform(({ value }) => (value === "true" ? true : value === "false" ? false : value))
  @IsBoolean()
  isArchived?: boolean
}

export class GetRecipesResponseDto {
  unitSystem!: UnitSystem
  recipes!: RecipeDto[]
  pagination!: PaginationResponseDto
}
