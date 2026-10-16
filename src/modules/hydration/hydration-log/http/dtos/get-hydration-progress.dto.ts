import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"

export class GetHydrationProgressRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date
}

export class GetHydrationProgressResponseDto {
  id: string
  date: Date
  targetConsumptionInMl: number
  totalRemaining: {
    inMl: number
    inPercentage: number
  }
  totalConsumed: {
    inMl: number
    inPercentage: number
  }
}
