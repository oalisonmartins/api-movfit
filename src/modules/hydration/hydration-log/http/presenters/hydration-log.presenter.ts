import { HydrationLog } from "../../domain/entities/hydration-log.entity"

interface HydrationLogHttpInput {
  hydrationLog: HydrationLog
}

export type HydrationLogHttpOutput = ReturnType<typeof HydrationLogPresenter.toHttp>

export class HydrationLogPresenter {
  static toHttp(input: HydrationLogHttpInput) {
    return {
      id: input.hydrationLog.id,
      userId: input.hydrationLog.userId,
      date: input.hydrationLog.date,
      totalConsumedInMl: input.hydrationLog.totalConsumedInMl,
      targetConsumptionInMl: input.hydrationLog.dailyGoalInMl,
    }
  }
}
