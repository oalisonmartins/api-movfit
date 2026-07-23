import { Last7DaysHydrationLogsPresenterHttpOutput } from "../presenters/last-7-days-hydration-logs.presenter"
import { HydrationLogDto } from "./hydration-log.dto"

export class GetLast7DaysHydrationLogsResponseDto implements Last7DaysHydrationLogsPresenterHttpOutput {
  hydrationLogs: Record<string, HydrationLogDto>
}
