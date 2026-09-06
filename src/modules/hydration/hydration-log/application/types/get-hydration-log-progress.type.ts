import { HydrationLogProgressHttpOutput } from "../../http/presenters/hydration-log-progress.presenter"

export interface GetHydrationLogProgressInput {
  date?: Date
}

export interface GetHydrationLogProgressOutput {
  hydrationLog: HydrationLogProgressHttpOutput
}
