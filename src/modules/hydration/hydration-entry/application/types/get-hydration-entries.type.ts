import { HydrationEntriesHttpOutput } from "../../http/presenters/hydration-entries.presenter"

export interface GetHydrationEntriesInput {
  from?: Date
  to?: Date
}

export interface GetHydrationEntriesOutput {
  hydrationEntries: HydrationEntriesHttpOutput
}
