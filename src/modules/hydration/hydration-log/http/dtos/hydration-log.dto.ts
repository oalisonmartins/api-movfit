import { ApiProperty } from "@nestjs/swagger"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HydrationLogHttpOutput } from "../presenters/hydration-log.presenter"
import { HydrationGoalBreakdownDto } from "./hydration-goal-breakdown.dto"

export class HydrationLogDto implements HydrationLogHttpOutput {
  id!: string
  userId!: string
  date!: Date
  unitSystem!: UnitSystem
  targetConsumption!: number
  totalConsumed!: number

  @ApiProperty({ type: HydrationGoalBreakdownDto, nullable: true })
  goalBreakdown!: HydrationGoalBreakdownDto | null
}
