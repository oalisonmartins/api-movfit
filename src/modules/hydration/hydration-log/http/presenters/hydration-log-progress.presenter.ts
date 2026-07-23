import type { HydrationLog } from "../../domain/entities/hydration-log.entity"

interface HydrationLogProgressPresenterInput {
  hydrationLog: HydrationLog
}

export type HydrationLogProgressHttpOutput = ReturnType<typeof HydrationLogProgressPresenter.toHttp>

export class HydrationLogProgressPresenter {
  static toHttp({ hydrationLog }: HydrationLogProgressPresenterInput) {
    return {
      id: hydrationLog.id,
      date: hydrationLog.date,
      targetConsumptionInMl: hydrationLog.dailyGoalInMl,
      totalRemaining: {
        inMl: Math.min(
          Math.max(hydrationLog.dailyGoalInMl - hydrationLog.totalConsumedInMl, 0),
          hydrationLog.dailyGoalInMl,
        ),
        inPercentage: Math.max(Math.min(1 - hydrationLog.totalConsumedInMl / hydrationLog.dailyGoalInMl, 1), 0),
      },
      totalConsumed: {
        inMl: Math.max(hydrationLog.totalConsumedInMl, 0),
        inPercentage: Math.max(Math.min(hydrationLog.totalConsumedInMl / hydrationLog.dailyGoalInMl, 1), 0),
      },
    }
  }
}
