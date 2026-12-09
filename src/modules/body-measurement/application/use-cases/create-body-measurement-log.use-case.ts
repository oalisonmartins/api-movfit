import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { BodyMeasurementLogPresenter } from "../../http/presenters/body-measurement-log.presenter"
import {
  CreateBodyMeasurementLogInput,
  CreateBodyMeasurementLogOutput,
} from "../types/create-body-measurement-log.type"
import { toMetricBodyMeasurements } from "../utils/to-metric-body-measurements.util"
import { assertLogDateNotInFuture } from "../validators/assert-log-date-not-in-future.validator"
import { assertMeasurementValuesWithinRange } from "../validators/assert-measurement-values-within-range.validator"
import { assertUniqueMeasurementSites } from "../validators/assert-unique-measurement-sites.validator"

@Injectable()
export class CreateBodyMeasurementLogUseCase {
  constructor(
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly transaction: TransactionRunner,
  ) {}

  async execute(input: CreateBodyMeasurementLogInput): Promise<CreateBodyMeasurementLogOutput> {
    const userId = this.requestContext.getUserId()
    const measurements = toMetricBodyMeasurements(input.measurements ?? [], this.requestContext.getUnitSystem())

    assertUniqueMeasurementSites(measurements)
    assertMeasurementValuesWithinRange(measurements)

    const timezone = this.requestContext.getTimezone()
    const date = input.date ? toCalendarDay(input.date) : getTodayInTimezone(timezone)

    assertLogDateNotInFuture({ date, timezone })

    // Medir de novo o mesmo ponto no mesmo dia atualiza o valor registrado.
    const upsertedMeasurementLog = await this.transaction.run(() =>
      this.bodyMeasurementLogRepository.upsert({
        userId,
        date,
        measurements,
      }),
    )

    return {
      bodyMeasurementLog: BodyMeasurementLogPresenter.toHttp({
        bodyMeasurementLog: upsertedMeasurementLog,
        unitSystem: this.requestContext.getUnitSystem(),
      }),
    }
  }
}
