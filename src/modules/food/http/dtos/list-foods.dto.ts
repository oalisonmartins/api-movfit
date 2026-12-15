import { Type } from "class-transformer"
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from "class-validator"
import { Trim } from "src/http/decorators/trim.decorator"
import { FoodDto } from "./food.dto"

export class ListFoodsRequestQueryDto {
  @IsOptional()
  @Trim()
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

export class ListFoodsResponseDto {
  foods!: FoodDto[]
}
