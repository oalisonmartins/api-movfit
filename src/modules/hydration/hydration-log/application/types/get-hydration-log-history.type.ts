export interface GetHydrationLogHistoryResponse {
  hydrationLogs: {
    id: string
    userId: string
    date: Date
    targetConsumptionInMl: number
    totalConsumedInMl: number
    hydrationEntries: {
      id: string
      consumedAt: Date
      amountConsumedInMl: number
    }[]
  }[]
}
