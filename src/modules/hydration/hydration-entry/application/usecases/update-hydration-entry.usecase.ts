import { Injectable, NotFoundException } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { TransactionRunner } from "src/infra/database/contracts/transaction.contract"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { UpdateHydrationEntryData } from "../types/update-hydration-entry.type"

@Injectable()
export class UpdateHydrationEntryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute({
    hydrationEntryId,
    hydrationLogId,
    amountConsumedInMl,
    dateOfConsumption,
  }: UpdateHydrationEntryData): Promise<void> {
    const userId = this.requestContext.getUserId()

    const [hydrationEntry, hydrationLog] = await Promise.all([
      this.hydrationEntryRepository.findOne(hydrationLogId, userId),
      this.hydrationLogRepository.findOne({
        userId,
        id: hydrationLogId,
        hydrationEntries: {
          some: {
            id: hydrationEntryId,
            userId,
          },
        },
      }),
    ])

    if (!hydrationEntry) {
      throw new NotFoundException({
        message: "Registro de hidratação não encontrado.",
        code: "HYDRATION_ENTRY_NOT_FOUND",
      })
    }

    if (!hydrationLog) {
      throw new NotFoundException({
        message: "Registro diário de hidratação não encontrado.",
        code: "HYDRATION_LOG_NOT_FOUND",
      })
    }

    const normalizedDateOfConsumption = new Date(dateOfConsumption ?? hydrationEntry.consumedAt)
    normalizedDateOfConsumption.setUTCHours(0, 0, 0, 0)

    const finalAmountInMl = amountConsumedInMl ?? hydrationEntry.amountInMl
    const dateHasChanged = dateOfConsumption && normalizedDateOfConsumption.getTime() !== hydrationLog.date.getTime()

    await this.transaction.run(async tx => {
      if (dateHasChanged) {
        await tx.hydrationLog.update({
          where: {
            id: hydrationLog.id,
            hydrationEntries: {
              some: {
                id: hydrationEntryId,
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
                id: hydrationEntryId,
                userId,
              },
            },
          },
        })

        const newHydrationLog = await this.hydrationLogService.findOrCreate(userId, normalizedDateOfConsumption)

        await tx.hydrationLog.update({
          where: { id: newHydrationLog.id },
          data: {
            hydrationEntries: {
              create: {
                userId,
                amountInMl: finalAmountInMl,
                consumedAt: normalizedDateOfConsumption,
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
          id: hydrationEntryId,
          hydrationLogId: hydrationEntry.hydrationLogId,
        },
        data: {
          amountInMl: finalAmountInMl,
          consumedAt: normalizedDateOfConsumption,
        },
      })
    })
  }
}
