import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HydrationGoalBreakdownDto } from "./hydration-goal-breakdown.dto"

export class GetHydrationLogsRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class GetHydrationLogsResponseDto {
  hydrationLogs!: {
    id: string
    userId: string
    date: Date
    unitSystem: UnitSystem
    targetConsumption: number
    totalConsumed: number
    goalBreakdown: HydrationGoalBreakdownDto | null
    hydrationEntries: {
      id: string
      userId: string
      hydrationLogId: string
      amountConsumed: number
      consumedAt: Date
    }[]
  }[]
}
