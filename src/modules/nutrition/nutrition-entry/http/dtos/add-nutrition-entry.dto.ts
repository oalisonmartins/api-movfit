import {
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from "class-validator";
import { TransformDate } from "src/common/decorators/transform-date.decorator";

import { AddNutritionEntryInput } from "../../application/types/add-entry.types";

export class AddNutritionEntryRequestDto implements AddNutritionEntryInput {
  @IsDate()
  @TransformDate()
  readonly date: Date;

  @IsInt()
  @Min(0)
  readonly amountInGrams: number;

  @IsString()
  @IsUUID()
  readonly foodId: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  readonly mealId?: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  readonly dietId?: string;
}
