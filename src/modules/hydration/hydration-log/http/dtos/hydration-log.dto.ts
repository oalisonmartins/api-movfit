import { HydrationLogHttpOutput } from "../presenters/hydration-log.presenter"

export class HydrationLogDto implements HydrationLogHttpOutput {
  id: string
  userId: string
  date: Date
  targetConsumptionInMl: number
  totalConsumedInMl: number
}
