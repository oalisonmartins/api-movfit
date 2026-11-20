import { HydrationEntryHttpOutput } from "../../http/presenters/hydration-entry.presenter"

export interface CreateHydrationEntryInput {
  amount: number
  consumedAt?: Date
}

export interface CreateHydrationEntryOutput {
  hydrationEntry: HydrationEntryHttpOutput
}
