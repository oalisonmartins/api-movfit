import { HydrationEntriesHistoryHttpOutput } from "../../http/presenters/hydration-entries-history.presenter"

export interface GetHydrationEntriesHistoryInput {
  from?: Date
  to?: Date
}

export interface GetHydrationEntriesHistoryOutput {
  hydrationEntries: HydrationEntriesHistoryHttpOutput
}
