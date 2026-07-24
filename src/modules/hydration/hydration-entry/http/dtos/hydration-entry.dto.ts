import { HydrationEntryPresenterHttpOutput } from "../presenters/hydration-entry.presenter"

export class HydrationEntryDto implements HydrationEntryPresenterHttpOutput {
  id: string
  userId: string
  hydrationLogId: string
  amountConsumedInMl: number
  consumptionDate: Date
}
