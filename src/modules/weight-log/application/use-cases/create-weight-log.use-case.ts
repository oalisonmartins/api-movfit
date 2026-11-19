import { Injectable } from "@nestjs/common"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { WeightLogPresenter } from "../../http/presenters/weight-log.presenter"
import { CreateWeightLogInput, CreateWeightLogOutput } from "../types/create-weight-log.type"

@Injectable()
export class CreateWeightLogUseCase {
  constructor(
    private readonly weightLogRepository: WeightLogRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute(input: CreateWeightLogInput): Promise<CreateWeightLogOutput> {
    const userId = this.requestContext.getUserId()
    const unitSystem = this.requestContext.getUnitSystem()

    const date = input.date ? toCalendarDay(input.date) : getTodayInTimezone(this.requestContext.getTimezone())

    // O WeightLog é a fonte da verdade; `Profile.currentWeightInKg` espelha o registro mais recente.
    const weightLog = await this.transaction.run(async () => {
      const upsertedWeightLog = await this.weightLogRepository.create({
        userId,
        weightInKg: toKilograms(input.weight, unitSystem),
        date,
      })

      const latestWeightLog = await this.weightLogRepository.findLatestByUserId({ userId })

      if (latestWeightLog?.id === upsertedWeightLog.id) {
        await this.profileRepository.update(userId, {
          currentWeightInKg: upsertedWeightLog.weightInKg,
        })
      }

      return upsertedWeightLog
    })

    return {
      weightLog: WeightLogPresenter.toHttp({ weightLog, unitSystem }),
    }
  }
}
