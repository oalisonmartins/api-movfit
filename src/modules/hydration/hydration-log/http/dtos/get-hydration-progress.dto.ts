import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HydrationGoalBreakdownDto } from "./hydration-goal-breakdown.dto"

export class GetHydrationProgressRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date
}

export class GetHydrationProgressResponseDto {
  id!: string
  date!: Date
  unitSystem!: UnitSystem
  targetConsumption!: number

  @ApiProperty({ type: HydrationGoalBreakdownDto, nullable: true })
  goalBreakdown!: HydrationGoalBreakdownDto | null

  totalRemaining!: {
    amount: number
    inPercentage: number
  }
  totalConsumed!: {
    amount: number
    inPercentage: number
  }
}
