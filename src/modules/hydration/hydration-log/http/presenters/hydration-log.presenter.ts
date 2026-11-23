import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"
import { HydrationLog } from "../../domain/entities/hydration-log.entity"
import { HydrationGoalBreakdownPresenter } from "./hydration-goal-breakdown.presenter"

interface HydrationLogHttpInput {
  hydrationLog: HydrationLog
  unitSystem: UnitSystem
}

export type HydrationLogHttpOutput = ReturnType<typeof HydrationLogPresenter.toHttp>

export class HydrationLogPresenter {
  static toHttp(input: HydrationLogHttpInput) {
    return {
      id: input.hydrationLog.id,
      userId: input.hydrationLog.userId,
      date: input.hydrationLog.date,
      unitSystem: input.unitSystem,
      totalConsumed: fromMilliliters(input.hydrationLog.totalConsumedInMl, input.unitSystem),
      targetConsumption: fromMilliliters(input.hydrationLog.dailyGoalInMl, input.unitSystem),
      goalBreakdown: HydrationGoalBreakdownPresenter.toHttp(input.hydrationLog, input.unitSystem),
    }
  }
}
