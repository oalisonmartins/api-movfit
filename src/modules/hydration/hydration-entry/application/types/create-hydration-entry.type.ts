import { HydrationEntryPresenterHttpOutput } from "../../http/presenters/hydration-entry.presenter"

export interface CreateHydrationEntryData {
  hydrationLogId: string
  amountConsumedInMl: number
  consumedAt: Date
}

export interface CreateHydrationEntryRequest {
  amountConsumedInMl: number
  dateOfConsumption?: Date
}

export interface CreateHydrationEntryResponse {
  hydrationEntry: HydrationEntryPresenterHttpOutput
}
