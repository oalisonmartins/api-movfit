import { Injectable } from "@nestjs/common"
import { HydrationEntryNotFoundError } from "src/modules/hydration/application/errors/hydration-entry-not-found.error"
import { HydrationLogNotFoundError } from "src/modules/hydration/application/errors/hydration-log-not-found.error"
import { assertValidHydrationEntry } from "src/modules/hydration/application/validators/assert-valid-hydration-entry.validator"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import { toMilliliters } from "src/shared/utils/to-milliliters.util"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { UpdateHydrationEntryInput } from "../types/update-hydration-entry.type"

@Injectable()
export class UpdateHydrationEntryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService,
  ) {}

  async execute(input: UpdateHydrationEntryInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const requestedAmountInMl =
      input.amount === undefined
        ? undefined
        : Math.round(toMilliliters(input.amount, this.requestContext.getUnitSystem()))

    assertValidHydrationEntry({ amountInMl: requestedAmountInMl, consumedAt: input.consumedAt })

    const [hydrationEntry, hydrationLog] = await Promise.all([
      this.hydrationEntryRepository.findOne({
        id: input.hydrationEntryId,
        hydrationLogId: input.hydrationLogId,
        userId,
      }),
      this.hydrationLogRepository.findOneByEntry({
        userId,
        id: input.hydrationLogId,
        hydrationEntryId: input.hydrationEntryId,
      }),
    ])

    if (!hydrationEntry) {
      throw new HydrationEntryNotFoundError()
    }

    if (!hydrationLog) {
      throw new HydrationLogNotFoundError()
    }

    const consumedAt = new Date(input.consumedAt ?? hydrationEntry.consumedAt)
    const consumptionDay = toCalendarDayInTimezone({ date: consumedAt, timezone: this.requestContext.getTimezone() })
    const dayHasChanged = input.consumedAt !== undefined && consumptionDay.getTime() !== hydrationLog.date.getTime()

    const targetHydrationLog = dayHasChanged
      ? await this.hydrationLogService.findOrCreate({
          userId,
          date: consumptionDay,
          timezone: this.requestContext.getTimezone(),
        })
      : hydrationLog

    await this.hydrationEntryRepository.update({
      userId,
      hydrationEntryId: hydrationEntry.id,
      fromHydrationLogId: hydrationLog.id,
      toHydrationLogId: targetHydrationLog.id,
      amountInMl: requestedAmountInMl,
      consumedAt,
    })
  }
}
