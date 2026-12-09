import { Injectable } from "@nestjs/common"
import { groupHydrationEntriesByLog } from "src/modules/hydration/application/utils/group-hydration-entries-by-log.util"
import { assertHydrationRange } from "src/modules/hydration/application/validators/assert-hydration-range.validator"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { HydrationLogsPresenter } from "../../http/presenters/hydration-logs.presenter"
import { HydrationLogService } from "../services/hydration-log.service"
import { GetHydrationLogsInput, GetHydrationLogsOutput } from "../types/get-hydration-logs-history.type"

const DEFAULT_RANGE_IN_DAYS = 7

@Injectable()
export class GetHydrationLogsUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService,
  ) {}

  async execute(input: GetHydrationLogsInput): Promise<GetHydrationLogsOutput> {
    const userId = this.requestContext.getUserId()

    const today = getTodayInTimezone(this.requestContext.getTimezone())

    const fromDate = input.from
      ? toCalendarDay(input.from)
      : addCalendarDays({ day: today, amount: -DEFAULT_RANGE_IN_DAYS })
    const toDate = input.to ? toCalendarDay(input.to) : today

    assertHydrationRange({ from: fromDate, to: toDate, today })

    const hydrationLogs = await this.hydrationLogService.findOrCreateMany({
      userId,
      timezone: this.requestContext.getTimezone(),
      range: {
        from: fromDate,
        to: toDate,
      },
    })

    const hydrationEntries = groupHydrationEntriesByLog(
      hydrationLogs.map(hydrationLog => hydrationLog.id),
      await this.hydrationEntryRepository.findMany({
        userId,
        hydrationLogIds: hydrationLogs.map(hydrationLog => hydrationLog.id),
      }),
    )

    return {
      hydrationLogs: HydrationLogsPresenter.toHttp({
        hydrationLogs,
        hydrationEntries,
        unitSystem: this.requestContext.getUnitSystem(),
      }),
    }
  }
}
