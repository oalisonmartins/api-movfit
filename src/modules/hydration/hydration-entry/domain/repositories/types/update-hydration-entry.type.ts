export interface UpdateHydrationEntryInput {
  userId: string
  hydrationEntryId: string
  fromHydrationLogId: string
  toHydrationLogId: string
  amountInMl?: number
  consumedAt: Date
}
