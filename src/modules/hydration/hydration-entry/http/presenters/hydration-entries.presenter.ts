import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"

interface HydrationEntriesHttpInput {
  hydrationEntries: Map<string, HydrationEntry[]>
}

export type HydrationEntriesHttpOutput = ReturnType<typeof HydrationEntriesPresenter.toHttp>

export class HydrationEntriesPresenter {
  static toHttp(input: HydrationEntriesHttpInput) {
    const hydrationLogsIds = Array.from(input.hydrationEntries.keys())

    return hydrationLogsIds.flatMap(hydrationLogId => {
      const currentHydrationEntries = input.hydrationEntries.get(hydrationLogId) ?? []

      return currentHydrationEntries.map(hydrationEntry => ({
        hydrationLogId,
        id: hydrationEntry.id,
        userId: hydrationEntry.userId,
        amountConsumedInMl: hydrationEntry.amountInMl,
        consumedAt: hydrationEntry.consumedAt,
      }))
    })
  }
}
