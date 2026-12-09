import { Injectable } from "@nestjs/common"
import { assertHydrationRange } from "src/modules/hydration/application/validators/assert-hydration-range.validator"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { HydrationEntriesPresenter } from "../../http/presenters/hydration-entries.presenter"
import { GetHydrationEntriesInput, GetHydrationEntriesOutput } from "../types/get-hydration-entries.type"

const DEFAULT_RANGE_IN_DAYS = 7

@Injectable()
export class GetHydrationEntriesUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetHydrationEntriesInput): Promise<GetHydrationEntriesOutput> {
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
    const hydrationEntriesMap = new Map<string, HydrationEntry[]>()

    for (const hydrationLog of hydrationLogs) {
      const hydrationEntries = await this.hydrationEntryRepository.findMany({
        userId,
        hydrationLogId: hydrationLog.id,
      })

      if (hydrationEntries.length > 0) {
        hydrationEntriesMap.set(hydrationLog.id, hydrationEntries)
      }
    }

    return {
      hydrationEntries: HydrationEntriesPresenter.toHttp({
        hydrationEntries: hydrationEntriesMap,
        unitSystem: this.requestContext.getUnitSystem(),
      }),
    }
  }
}
