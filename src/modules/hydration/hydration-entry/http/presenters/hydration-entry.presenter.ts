import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"

interface HydrationEntryPresenterInput {
  hydrationEntry: HydrationEntry
}

export type HydrationEntryPresenterHttpOutput = ReturnType<typeof HydrationEntryPresenter.toHttp>

export class HydrationEntryPresenter {
  static toHttp({ hydrationEntry }: HydrationEntryPresenterInput) {
    return {
      id: hydrationEntry.id,
      userId: hydrationEntry.userId,
      hydrationLogId: hydrationEntry.hydrationLogId,
      amountConsumedInMl: hydrationEntry.amountInMl,
      consumptionDate: hydrationEntry.consumedAt,
    }
  }
}
