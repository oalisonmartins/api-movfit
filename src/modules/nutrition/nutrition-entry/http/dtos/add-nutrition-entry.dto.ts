import { Type } from "class-transformer"
import { IsDate, IsInt, IsOptional, IsString, IsUUID } from "class-validator"

import { AddNutritionEntryInput, AddNutritionEntryOutput } from "../../application/types/add-nutrition-entry.type"
import { NutritionEntryDto } from "./nutrition-entry.dto"

export class AddNutritionEntryRequestDto implements AddNutritionEntryInput {
  @IsDate()
  @Type(() => Date)
  consumedAt: Date

  @IsInt()
  @Type(() => Number)
  amountConsumedInGrams: number

  @IsString()
  @IsUUID()
  foodId: string

  @IsOptional()
  @IsString()
  @IsUUID()
  mealId?: string

  @IsOptional()
  @IsString()
  @IsUUID()
  dietId?: string
}

export class AddNutritionEntryResponseDto implements AddNutritionEntryOutput {
  nutritionEntry: NutritionEntryDto
}
