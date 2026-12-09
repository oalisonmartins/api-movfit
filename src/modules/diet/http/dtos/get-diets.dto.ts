import { PaginationRequestDto, PaginationResponseDto } from "src/shared/dtos/pagination-request.dto"
import { DietHttpDto } from "./diet-http.dto"

export class GetDietsRequestQueryDto extends PaginationRequestDto {}

export class GetDietsResponseDto {
  diets!: DietHttpDto[]
  pagination!: PaginationResponseDto
}
