import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import { HydrationLogProgressHttpOutput } from "../presenters/hydration-log-progress.presenter"

export class GetHydrationLogProgressRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date
}

export class GetHydrationLogProgressResponseDto implements HydrationLogProgressHttpOutput {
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
