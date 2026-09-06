import { HydrationEntryHttpOutput } from "../presenters/hydration-entry.presenter"

export class HydrationEntryDto implements HydrationEntryHttpOutput {
  id: string
  userId: string
  hydrationLogId: string
  amountConsumedInMl: number
  consumptionDate: Date
}
