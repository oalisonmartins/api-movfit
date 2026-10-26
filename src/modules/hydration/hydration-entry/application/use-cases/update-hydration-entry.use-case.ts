import { Injectable } from "@nestjs/common"
import { HydrationEntryNotFoundError } from "src/modules/hydration/application/errors/hydration-entry-not-found.error"
import { HydrationLogNotFoundError } from "src/modules/hydration/application/errors/hydration-log-not-found.error"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { UpdateHydrationEntryInput } from "../types/update-hydration-entry.type"

@Injectable()
export class UpdateHydrationEntryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute(input: UpdateHydrationEntryInput): Promise<void> {
    const userId = this.requestContext.getUserId()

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

    const timezone = this.requestContext.getTimezone()
    const consumedAt = new Date(input.consumedAt ?? hydrationEntry.consumedAt)
    const normalizedDateOfConsumption = toCalendarDayInTimezone({ date: consumedAt, timezone })

    const finalAmountInMl = input.amountInMl ?? hydrationEntry.amountInMl
    const dateHasChanged = input.consumedAt && normalizedDateOfConsumption.getTime() !== hydrationLog.date.getTime()

    await this.transaction.run(async tx => {
      if (dateHasChanged) {
        await tx.hydrationLog.update({
          where: {
            id: hydrationLog.id,
            hydrationEntries: {
              some: {
                id: input.hydrationEntryId,
                userId,
              },
            },
          },
          data: {
            totalConsumedInMl: {
              decrement: finalAmountInMl,
            },
            hydrationEntries: {
              delete: {
                id: input.hydrationEntryId,
                userId,
              },
            },
          },
        })

        const newHydrationLog = await this.hydrationLogService.findOrCreate({
          userId,
          date: normalizedDateOfConsumption,
        })

        await tx.hydrationLog.update({
          where: { id: newHydrationLog.id },
          data: {
            hydrationEntries: {
              create: {
                userId,
                amountInMl: finalAmountInMl,
                consumedAt,
              },
            },
            totalConsumedInMl: {
              increment: finalAmountInMl,
            },
          },
        })

        return
      }

      await tx.hydrationEntry.update({
        where: {
          userId: hydrationEntry.userId,
          id: input.hydrationEntryId,
          hydrationLogId: hydrationEntry.hydrationLogId,
        },
        data: {
          amountInMl: finalAmountInMl,
          consumedAt,
        },
      })
    })
  }
}
