import { HydrationLogHttpOutput } from "../../http/presenters/hydration-log.presenter"

export interface GetHydrationLogInput {
  date?: Date
}

export interface GetHydrationLogOutput {
  hydrationLog: HydrationLogHttpOutput
}
