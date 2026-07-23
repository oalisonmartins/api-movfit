import { HydrationEntry } from "generated/prisma/client"
import type { HydrationLog } from "../../domain/entities/hydration-log.entity"

interface HydrationLogsHistoryPresenterInput {
  hydrationLogs: HydrationLog[]
  hydrationEntries: Map<string, HydrationEntry[]>
}

export type HydrationLogsHistoryPresenterHttpOutput = ReturnType<typeof HydrationLogsHistoryPresenter.toHttp>

export class HydrationLogsHistoryPresenter {
  static toHttp({ hydrationLogs, hydrationEntries }: HydrationLogsHistoryPresenterInput) {
    return hydrationLogs.map(hydrationLog => {
      const currentHydrationEntries = hydrationEntries.get(hydrationLog.id) ?? []

      return {
        id: hydrationLog.id,
        userId: hydrationLog.userId,
        date: hydrationLog.date,
        targetConsumptionInMl: hydrationLog.dailyGoalInMl,
        totalConsumedInMl: hydrationLog.totalConsumedInMl,
        hydrationEntries: currentHydrationEntries.map(hydrationEntry => ({
          id: hydrationEntry.id,
          consumedAt: hydrationEntry.consumedAt,
          amountConsumedInMl: hydrationEntry.amountInMl,
        })),
      }
    })
  }
}
