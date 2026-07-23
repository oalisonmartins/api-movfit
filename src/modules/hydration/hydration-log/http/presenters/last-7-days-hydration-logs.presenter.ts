import type { HydrationLog } from "../../domain/entities/hydration-log.entity"
import { type HydrationLogHttpOutput, HydrationLogPresenter } from "./hydration-log.presenter"

interface Last7DaysHydrationLogsPresenterInput {
  last7Days: string[]
  hydrationLogsPerDay: Record<string, HydrationLog>
}

export type Last7DaysHydrationLogsPresenterHttpOutput = ReturnType<typeof Last7DaysHydrationLogsPresenter.toHttp>

export class Last7DaysHydrationLogsPresenter {
  static toHttp({ last7Days, hydrationLogsPerDay }: Last7DaysHydrationLogsPresenterInput) {
    return {
      hydrationLogs: last7Days.reduce<Record<string, HydrationLogHttpOutput>>((hydrationLogsAcc, day) => {
        const hydrationLog = hydrationLogsPerDay[day]
        hydrationLogsAcc[day] = HydrationLogPresenter.toHttp({ hydrationLog })
        return hydrationLogsAcc
      }, {}),
    }
  }
}
