export interface UpdateHydrationEntryData {
  hydrationLogId: string
  hydrationEntryId: string
  amountConsumedInMl?: number
  dateOfConsumption?: Date
}

export interface UpdateHydrationEntryRequest {
  amountConsumedInMl?: number
  dateOfConsumption?: Date
}
