import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"

interface HydrationEntryHttpInput {
  hydrationEntry: HydrationEntry
}

export type HydrationEntryHttpOutput = ReturnType<typeof HydrationEntryPresenter.toHttp>

export class HydrationEntryPresenter {
  static toHttp(input: HydrationEntryHttpInput) {
    return {
      id: input.hydrationEntry.id,
      userId: input.hydrationEntry.userId,
      hydrationLogId: input.hydrationEntry.hydrationLogId,
      amountConsumedInMl: input.hydrationEntry.amountInMl,
      consumptionDate: input.hydrationEntry.consumedAt,
    }
  }
}
