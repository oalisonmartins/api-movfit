import { Type } from "class-transformer"
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from "class-validator"
import type { ListFoodsInput, ListFoodsOutput } from "src/modules/food/application/types/list-foods.type"
import { FoodDto } from "./food.dto"

export class ListFoodsRequestDto implements Partial<ListFoodsInput> {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  @Type(() => Number)
  limit?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  @Type(() => Number)
  offset?: number
}

export class ListFoodsResponseDto implements ListFoodsOutput {
  foods: FoodDto[]
}
