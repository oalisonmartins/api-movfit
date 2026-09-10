import { Type } from "class-transformer"
import { IsDate, IsNumber } from "class-validator"

export class CreateWeightLogRequestDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  weightInKg: number

  @IsDate()
  @Type(() => Date)
  date: Date
}
