export interface CreateHydrationLogResponse {
  hydrationLog: {
    id: string
    userId: string
    date: Date
    targetConsumptionInMl: number
    totalConsumedInMl: number
  }
}
