import { Type } from "class-transformer"
import { IsInt, IsOptional, IsString } from "class-validator"
import type { SearchFoodInput, SearchFoodOutput } from "src/modules/food/application/types/search-food.types"
import { FoodDto } from "./food.dto"

export class SearchFoodRequestDto implements Partial<SearchFoodInput> {
  @IsOptional()
  @IsString()
  @Type(() => String)
  name: string

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  limit?: number

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  offset?: number
}

export class SearchFoodResponseDto implements SearchFoodOutput {
  foods: FoodDto[]
}
