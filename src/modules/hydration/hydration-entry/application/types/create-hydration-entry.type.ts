import { HydrationEntryHttpOutput } from "../../http/presenters/hydration-entry.presenter"

export interface CreateHydrationEntryInput {
  /** Quantidade em ml (METRIC) ou fl oz (IMPERIAL), conforme o sistema de medidas do usuário. */
  amount: number
  consumedAt?: Date
}

export interface CreateHydrationEntryOutput {
  hydrationEntry: HydrationEntryHttpOutput
}
