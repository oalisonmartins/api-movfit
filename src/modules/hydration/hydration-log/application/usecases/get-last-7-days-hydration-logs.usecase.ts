import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationLog } from "../../domain/entities/hydration-log.entity"
import {
  Last7DaysHydrationLogsPresenter,
  Last7DaysHydrationLogsPresenterHttpOutput,
} from "../../http/presenters/last-7-days-hydration-logs.presenter"
import { HydrationLogService } from "../services/hydration-log.service"

@Injectable()
export class GetLast7DaysHydrationLogsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService,
  ) {}

  async execute(): Promise<Last7DaysHydrationLogsPresenterHttpOutput> {
    const userId = this.requestContext.getUserId()

    const today = new Date()

    const last7Days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() - index)

      return date.toISOString().split("T")[0]
    })

    const hydrationLogsPerDay: Record<string, HydrationLog> = {}

    for (const day of last7Days) {
      const date = new Date(day)
      date.setUTCHours(0, 0, 0, 0)

      const hydrationLog = await this.hydrationLogService.findOrCreate(userId, date)

      hydrationLogsPerDay[day] = hydrationLog
    }

    return Last7DaysHydrationLogsPresenter.toHttp({ last7Days, hydrationLogsPerDay })
  }
}
