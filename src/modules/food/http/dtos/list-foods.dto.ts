import { Type } from "class-transformer"
import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator"
import type { ListFoodsInput, ListFoodsOutput } from "src/modules/food/application/types/list-foods.type"
import { FoodDto } from "./food.dto"

export class ListFoodsRequestDto implements Partial<ListFoodsInput> {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  limit?: number

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  offset?: number
}

export class ListFoodsResponseDto implements ListFoodsOutput {
  foods: FoodDto[]
}
