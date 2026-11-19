import { HydrationEntryHttpOutput } from "../presenters/hydration-entry.presenter"

export class HydrationEntryDto implements HydrationEntryHttpOutput {
  id: string
  userId: string
  hydrationLogId: string
  /** Quantidade em ml (METRIC) ou fl oz (IMPERIAL). */
  amountConsumed: number
  consumedAt: Date
}
