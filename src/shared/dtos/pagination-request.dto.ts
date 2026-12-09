import { Type } from "class-transformer"
import { IsInt, IsOptional, Max, Min } from "class-validator"
import { MAX_PAGE_OFFSET, MAX_PAGE_SIZE } from "src/shared/constants/pagination.constants"

export class PaginationRequestDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  @Type(() => Number)
  limit?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_PAGE_OFFSET)
  @Type(() => Number)
  offset?: number
}

export class PaginationResponseDto {
  limit!: number
  offset!: number
  hasMore!: boolean
}
