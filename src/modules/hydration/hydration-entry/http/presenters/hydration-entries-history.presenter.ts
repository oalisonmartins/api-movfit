import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"

interface HydrationEntriesHistoryPresenterInput {
  hydrationEntries: Map<string, HydrationEntry[]>
}

export type HydrationEntriesHistoryPresenterHttpOutput = ReturnType<typeof HydrationEntriesHistoryPresenter.toHttp>

export class HydrationEntriesHistoryPresenter {
  static toHttp({ hydrationEntries }: HydrationEntriesHistoryPresenterInput) {
    const hydrationLogsIds = Array.from(hydrationEntries.keys())

    return {
      hydrationEntries: hydrationLogsIds.flatMap(hydrationLogId => {
        const currentHydrationEntries = hydrationEntries.get(hydrationLogId) ?? []

        return currentHydrationEntries.map(hydrationEntry => ({
          hydrationLogId,
          id: hydrationEntry.id,
          userId: hydrationEntry.userId,
          amountConsumedInMl: hydrationEntry.amountInMl,
          dateOfConsumption: hydrationEntry.consumedAt,
        }))
      }),
    }
  }
}
