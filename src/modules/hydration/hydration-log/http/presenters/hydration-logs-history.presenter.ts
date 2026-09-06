import { HydrationEntry } from "generated/prisma/client"
import { HydrationEntryPresenter } from "src/modules/hydration/hydration-entry/http/presenters/hydration-entry.presenter"
import type { HydrationLog } from "../../domain/entities/hydration-log.entity"

interface HydrationLogsHistoryHttpInput {
  hydrationLogs: HydrationLog[]
  hydrationEntries: Map<string, HydrationEntry[]>
}

export type HydrationLogsHistoryHttpOutput = ReturnType<typeof HydrationLogsHistoryPresenter.toHttp>

export class HydrationLogsHistoryPresenter {
  static toHttp(input: HydrationLogsHistoryHttpInput) {
    return input.hydrationLogs.map(hydrationLog => {
      const currentHydrationEntries = input.hydrationEntries.get(hydrationLog.id) ?? []

      return {
        id: hydrationLog.id,
        userId: hydrationLog.userId,
        date: hydrationLog.date,
        targetConsumptionInMl: hydrationLog.dailyGoalInMl,
        totalConsumedInMl: hydrationLog.totalConsumedInMl,
        hydrationEntries: currentHydrationEntries.map(hydrationEntry =>
          HydrationEntryPresenter.toHttp({ hydrationEntry }),
        ),
      }
    })
  }
}
