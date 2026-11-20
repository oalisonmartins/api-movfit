export interface UpdateHydrationEntryInput {
  userId: string
  hydrationEntryId: string
  fromHydrationLogId: string
  toHydrationLogId: string
  previousAmountInMl: number
  amountInMl: number
  consumedAt: Date
}
