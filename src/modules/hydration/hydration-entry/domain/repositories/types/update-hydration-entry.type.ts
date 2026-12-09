export interface UpdateHydrationEntryInput {
  userId: string
  hydrationEntryId: string
  fromHydrationLogId: string
  toHydrationLogId: string
  /** Sem valor, a quantidade gravada é mantida. */
  amountInMl?: number
  consumedAt: Date
}
