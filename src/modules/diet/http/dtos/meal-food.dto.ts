import { Type } from "class-transformer"
import { IsNotEmpty, IsNumber, IsPositive, IsString, IsUUID } from "class-validator"

export class MealFood {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  foodId: string

  // Em g (METRIC) ou oz (IMPERIAL).
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount: number
}
