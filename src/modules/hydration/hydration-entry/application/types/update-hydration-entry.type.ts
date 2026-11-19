export interface UpdateHydrationEntryInput {
  hydrationLogId: string
  hydrationEntryId: string
  /** Quantidade em ml (METRIC) ou fl oz (IMPERIAL), conforme o sistema de medidas do usuário. */
  amount?: number
  consumedAt?: Date
}
