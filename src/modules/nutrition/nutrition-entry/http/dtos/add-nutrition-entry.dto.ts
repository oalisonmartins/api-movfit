import { Type } from "class-transformer";
import { IsDate, IsInt, IsOptional, IsString, IsUUID } from "class-validator";
import { TransformDate } from "src/common/decorators/transform-date.decorator";

import { AddNutritionEntryInput } from "../../application/types/add-nutrition-entry.type";

export class AddNutritionEntryRequestDto implements AddNutritionEntryInput {
  @IsDate()
  @TransformDate()
  consumedAt: Date;

  @IsInt()
  @Type(() => Number)
  amountConsumedInGrams: number;

  @IsString()
  @IsUUID()
  foodId: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  mealId?: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  dietId?: string;
}
