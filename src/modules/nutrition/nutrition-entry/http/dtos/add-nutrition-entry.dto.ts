import { Type } from "class-transformer"
import { IsDate, IsNumber, IsOptional, IsPositive, IsString, IsUUID } from "class-validator"

import { AddNutritionEntryInput } from "../../application/types/add-nutrition-entry.type"
import { NutritionEntryDto } from "./nutrition-entry.dto"

export class AddNutritionEntryRequestDto implements AddNutritionEntryInput {
  @IsDate()
  @Type(() => Date)
  consumedAt!: Date

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amountConsumed!: number

  @IsString()
  @IsUUID()
  foodId!: string

  @IsOptional()
  @IsString()
  @IsUUID()
  mealId?: string

  @IsOptional()
  @IsString()
  @IsUUID()
  dietId?: string
}

export class AddNutritionEntryResponseDto {
  nutritionEntry!: NutritionEntryDto
}
