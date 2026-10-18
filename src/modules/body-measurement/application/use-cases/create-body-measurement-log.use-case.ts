import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { BodyMeasurementLogPresenter } from "../../http/presenters/body-measurement-log.presenter"
import {
  CreateBodyMeasurementLogInput,
  CreateBodyMeasurementLogOutput,
} from "../types/create-body-measurement-log.type"
import { assertUniqueMeasurementSites, normalizeMeasurementDate } from "../validators/body-measurement.validators"

@Injectable()
export class CreateBodyMeasurementLogUseCase {
  constructor(
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateBodyMeasurementLogInput): Promise<CreateBodyMeasurementLogOutput> {
    const userId = this.requestContext.getUserId()
    const measurements = input.measurements ?? []

    assertUniqueMeasurementSites(measurements)

    const dateUTC = normalizeMeasurementDate(input.date)

    const upsertedMeasurementLog = await this.bodyMeasurementLogRepository.upsert({
      userId,
      date: dateUTC,
      measurements,
    })

    return {
      bodyMeasurementLog: BodyMeasurementLogPresenter.toHttp({
        bodyMeasurementLog: upsertedMeasurementLog,
      }),
    }
  }
}
