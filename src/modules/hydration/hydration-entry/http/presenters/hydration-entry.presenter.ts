import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"
import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"

interface HydrationEntryHttpInput {
  hydrationEntry: HydrationEntry
  unitSystem: UnitSystem
}

export type HydrationEntryHttpOutput = ReturnType<typeof HydrationEntryPresenter.toHttp>

export class HydrationEntryPresenter {
  static toHttp(input: HydrationEntryHttpInput) {
    return {
      id: input.hydrationEntry.id,
      userId: input.hydrationEntry.userId,
      hydrationLogId: input.hydrationEntry.hydrationLogId,
      amountConsumed: fromMilliliters(input.hydrationEntry.amountInMl, input.unitSystem),
      consumedAt: input.hydrationEntry.consumedAt,
    }
  }
}
