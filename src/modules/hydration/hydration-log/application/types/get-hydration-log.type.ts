import { HydrationLogHttpOutput } from "../../http/presenters/hydration-log.presenter"

export interface GetHydrationLogRequest {
  date?: Date
}

export interface GetHydrationLogResponse {
  hydrationLog: HydrationLogHttpOutput
}
