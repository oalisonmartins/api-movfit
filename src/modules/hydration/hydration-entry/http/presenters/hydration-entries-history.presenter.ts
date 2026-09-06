import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"

interface HydrationEntriesHistoryHttpInput {
  hydrationEntries: Map<string, HydrationEntry[]>
}

export type HydrationEntriesHistoryHttpOutput = ReturnType<typeof HydrationEntriesHistoryPresenter.toHttp>

export class HydrationEntriesHistoryPresenter {
  static toHttp(input: HydrationEntriesHistoryHttpInput) {
    const hydrationLogsIds = Array.from(input.hydrationEntries.keys())

    return hydrationLogsIds.flatMap(hydrationLogId => {
      const currentHydrationEntries = input.hydrationEntries.get(hydrationLogId) ?? []

      return currentHydrationEntries.map(hydrationEntry => ({
        hydrationLogId,
        id: hydrationEntry.id,
        userId: hydrationEntry.userId,
        amountConsumedInMl: hydrationEntry.amountInMl,
        dateOfConsumption: hydrationEntry.consumedAt,
      }))
    })
  }
}
