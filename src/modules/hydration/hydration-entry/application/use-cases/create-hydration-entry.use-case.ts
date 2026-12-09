import { Injectable } from "@nestjs/common"
import { assertValidHydrationEntry } from "src/modules/hydration/application/validators/assert-valid-hydration-entry.validator"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import { toMilliliters } from "src/shared/utils/to-milliliters.util"
import { HydrationEntryPresenter } from "../../http/presenters/hydration-entry.presenter"
import { CreateHydrationEntryInput, CreateHydrationEntryOutput } from "../types/create-hydration-entry.type"

@Injectable()
export class CreateHydrationEntryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateHydrationEntryInput): Promise<CreateHydrationEntryOutput> {
    const userId = this.requestContext.getUserId()
    const timezone = this.requestContext.getTimezone()
    const unitSystem = this.requestContext.getUnitSystem()

    const amountInMl = Math.round(toMilliliters(input.amount, unitSystem))

    assertValidHydrationEntry({ amountInMl, consumedAt: input.consumedAt })

    const consumedAt = input.consumedAt ?? new Date()
    const date = toCalendarDayInTimezone({ date: consumedAt, timezone })

    const hydrationLog = await this.hydrationLogService.findOrCreate({
      userId,
      date,
      timezone,
    })

    const hydrationEntry = await this.hydrationEntryRepository.create({
      userId,
      hydrationLogId: hydrationLog.id,
      amountInMl,
      consumedAt,
    })

    return {
      hydrationEntry: HydrationEntryPresenter.toHttp({ hydrationEntry, unitSystem }),
    }
  }
}
