import { Injectable } from "@nestjs/common"
import { assertValidWeight } from "src/modules/profile/application/validators/assert-valid-weight.validator"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { WeightLogPresenter } from "../../http/presenters/weight-log.presenter"
import { CreateWeightLogInput, CreateWeightLogOutput } from "../types/create-weight-log.type"
import { assertLogDateNotInFuture } from "../validators/assert-log-date-not-in-future.validator"

@Injectable()
export class CreateWeightLogUseCase {
  constructor(
    private readonly weightLogRepository: WeightLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute(input: CreateWeightLogInput): Promise<CreateWeightLogOutput> {
    const userId = this.requestContext.getUserId()
    const unitSystem = this.requestContext.getUnitSystem()

    const timezone = this.requestContext.getTimezone()

    assertValidWeight({ weight: input.weight, unitSystem })

    const date = input.date ? toCalendarDay(input.date) : getTodayInTimezone(timezone)

    assertLogDateNotInFuture({ date, timezone })

    const weightLog = await this.transaction.run(() =>
      this.weightLogRepository.upsert({
        userId,
        date,
        weightInKg: toKilograms(input.weight, unitSystem),
      }),
    )

    return {
      weightLog: WeightLogPresenter.toHttp({
        weightLog,
        unitSystem,
      }),
    }
  }
}
