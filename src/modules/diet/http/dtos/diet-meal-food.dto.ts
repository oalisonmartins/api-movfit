import { Type } from "class-transformer"
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID } from "class-validator"
import { DietMealFoodDraftInput } from "../../application/types/create-diet.type"

export class DietMealFood implements DietMealFoodDraftInput {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  foodId!: string

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount?: number

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  currentAmount?: number
}
