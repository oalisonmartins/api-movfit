import { HydrationLogsHistoryHttpOutput } from "../../http/presenters/hydration-logs.presenter"

export interface GetHydrationLogsInput {
  from?: Date
  to?: Date
}

export interface GetHydrationLogsOutput {
  hydrationLogs: HydrationLogsHistoryHttpOutput
}
