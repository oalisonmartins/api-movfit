import { Type } from "class-transformer"
import { IsDate, IsNumber, IsOptional, IsPositive } from "class-validator"
import { CreateWeightLogInput, CreateWeightLogOutput } from "../../application/types/create-weight-log.type"
import { WeightLogHttpOutput } from "../presenters/weight-log.presenter"

export class CreateWeightLogRequestDto implements CreateWeightLogInput {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  @IsPositive()
  weight: number

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date
}

export class WeightLogDto implements WeightLogHttpOutput {
  id: string
  date: Date
  /** Peso em kg (METRIC) ou lb (IMPERIAL). */
  weight: number
}

export class CreateWeightLogResponseDto implements CreateWeightLogOutput {
  weightLog: WeightLogDto
}
