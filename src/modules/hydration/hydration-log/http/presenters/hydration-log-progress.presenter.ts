import type { HydrationLog } from "../../domain/entities/hydration-log.entity"

interface HydrationLogProgressHttpInput {
  hydrationLog: HydrationLog
}

export type HydrationLogProgressHttpOutput = ReturnType<typeof HydrationLogProgressPresenter.toHttp>

export class HydrationLogProgressPresenter {
  static toHttp(input: HydrationLogProgressHttpInput) {
    return {
      id: input.hydrationLog.id,
      date: input.hydrationLog.date,
      targetConsumptionInMl: input.hydrationLog.dailyGoalInMl,
      totalRemaining: {
        inMl: Math.min(
          Math.max(input.hydrationLog.dailyGoalInMl - input.hydrationLog.totalConsumedInMl, 0),
          input.hydrationLog.dailyGoalInMl,
        ),
        inPercentage: Math.max(
          Math.min(1 - input.hydrationLog.totalConsumedInMl / input.hydrationLog.dailyGoalInMl, 1),
          0,
        ),
      },
      totalConsumed: {
        inMl: Math.max(input.hydrationLog.totalConsumedInMl, 0),
        inPercentage: Math.max(Math.min(input.hydrationLog.totalConsumedInMl / input.hydrationLog.dailyGoalInMl, 1), 0),
      },
    }
  }
}
