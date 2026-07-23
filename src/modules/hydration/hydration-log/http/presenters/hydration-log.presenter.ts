import { HydrationLog } from "../../domain/entities/hydration-log.entity"

interface HydrationLogPresenterInput {
  hydrationLog: HydrationLog
}

export type HydrationLogHttpOutput = ReturnType<typeof HydrationLogPresenter.toHttp>

export class HydrationLogPresenter {
  static toHttp({ hydrationLog }: HydrationLogPresenterInput) {
    return {
      id: hydrationLog.id,
      userId: hydrationLog.userId,
      date: hydrationLog.date,
      totalConsumedInMl: hydrationLog.totalConsumedInMl,
      targetConsumptionInMl: hydrationLog.dailyGoalInMl,
    }
  }
}
