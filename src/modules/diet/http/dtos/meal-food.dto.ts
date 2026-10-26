import { Type } from "class-transformer"
import { IsInt, IsNotEmpty, IsString, IsUUID, Min } from "class-validator"

export class MealFood {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  foodId: string

  @IsInt()
  @Type(() => Number)
  @Min(1)
  amountInGrams: number
}
