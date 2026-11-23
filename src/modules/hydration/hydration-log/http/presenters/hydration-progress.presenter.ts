import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"
import type { HydrationLog } from "../../domain/entities/hydration-log.entity"
import { HydrationGoalBreakdownPresenter } from "./hydration-goal-breakdown.presenter"

interface HydrationProgressHttpInput {
  hydrationLog: HydrationLog
  unitSystem: UnitSystem
}

export type HydrationProgressHttpOutput = ReturnType<typeof HydrationProgressPresenter.toHttp>

export class HydrationProgressPresenter {
  static toHttp({ hydrationLog, unitSystem }: HydrationProgressHttpInput) {
    const remainingInMl = Math.min(
      Math.max(hydrationLog.dailyGoalInMl - hydrationLog.totalConsumedInMl, 0),
      hydrationLog.dailyGoalInMl,
    )
    const consumedInMl = Math.max(hydrationLog.totalConsumedInMl, 0)

    return {
      id: hydrationLog.id,
      date: hydrationLog.date,
      unitSystem,
      targetConsumption: fromMilliliters(hydrationLog.dailyGoalInMl, unitSystem),
      goalBreakdown: HydrationGoalBreakdownPresenter.toHttp(hydrationLog, unitSystem),
      totalRemaining: {
        amount: fromMilliliters(remainingInMl, unitSystem),
        inPercentage: Math.max(Math.min(1 - hydrationLog.totalConsumedInMl / hydrationLog.dailyGoalInMl, 1), 0),
      },
      totalConsumed: {
        amount: fromMilliliters(consumedInMl, unitSystem),
        inPercentage: Math.max(Math.min(hydrationLog.totalConsumedInMl / hydrationLog.dailyGoalInMl, 1), 0),
      },
    }
  }
}
