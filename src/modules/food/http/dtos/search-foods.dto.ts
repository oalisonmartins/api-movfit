import { ApiProperty } from "@nestjs/swagger/dist";
import { Type } from "class-transformer";
import { IsBoolean, IsInt, IsOptional } from "class-validator";
import { TransformBooleanQuery } from "src/common/decorators/transform-boolean-query.decorator";
import type {
  SearchFoodsInput,
  SearchFoodsOutput,
} from "src/modules/food/application/types/search-foods.types";
import { Food } from "src/modules/food/domain/entities/food.entity";

export class SearchFoodsRequestDto implements Partial<SearchFoodsInput> {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  readonly limit?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  readonly offset?: number;

  @IsOptional()
  @IsBoolean()
  @TransformBooleanQuery()
  readonly isRecipe?: boolean;
}

export class SearchFoodsResponseDto implements SearchFoodsOutput {
  @ApiProperty({ type: "integer", default: 0 })
  readonly total: number;

  @ApiProperty({ type: [Food], isArray: true })
  readonly foods: Food[];
}
