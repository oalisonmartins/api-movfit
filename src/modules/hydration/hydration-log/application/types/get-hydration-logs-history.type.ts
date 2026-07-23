import { HydrationLogsHistoryPresenterHttpOutput } from "../../http/presenters/hydration-logs-history.presenter"

export interface GetHydrationLogsHistoryRequest {
  from?: Date
  to?: Date
}

export interface GetHydrationLogsHistoryResponse {
  hydrationLogs: HydrationLogsHistoryPresenterHttpOutput
}
