import { HydrationLogsHistoryHttpOutput } from "../../http/presenters/hydration-logs-history.presenter"

export interface GetHydrationLogsHistoryInput {
  from?: Date
  to?: Date
}

export interface GetHydrationLogsHistoryOutput {
  hydrationLogs: HydrationLogsHistoryHttpOutput
}
