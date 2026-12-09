import { Type } from "class-transformer"
import { IsNotEmpty, IsNumber, IsPositive, IsString, IsUUID } from "class-validator"

export class MealFood {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  foodId!: string

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount!: number
}
