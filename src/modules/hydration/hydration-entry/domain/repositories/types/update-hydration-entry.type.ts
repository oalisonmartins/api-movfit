export interface UpdateHydrationEntryInput {
  userId: string
  hydrationEntryId: string
  /** Log em que a entry está hoje. */
  fromHydrationLogId: string
  /** Log do dia de consumo após a alteração; igual a `fromHydrationLogId` quando o dia não muda. */
  toHydrationLogId: string
  /** Quantidade atualmente registrada, usada para estornar o total do log de origem. */
  previousAmountInMl: number
  amountInMl: number
  consumedAt: Date
}
