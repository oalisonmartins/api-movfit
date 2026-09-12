import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { BodyMeasurementLogPresenter } from "../../http/presenters/body-measurement-log.presenter"
import { BodyMeasurementLogAlreadyExistsError } from "../errors/body-measurement-log-already-exists.error"
import { DuplicatedMeasuredMuscleError } from "../errors/duplicated-measured-muscle.error"
import {
  CreateBodyMeasurementLogInput,
  CreateBodyMeasurementLogOutput,
} from "../types/create-body-measurement-log.type"

@Injectable()
export class CreateBodyMeasurementLogUseCase {
  constructor(
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateBodyMeasurementLogInput): Promise<CreateBodyMeasurementLogOutput> {
    const userId = this.requestContext.getUserId()
    const measurements = input.measurements ?? []

    const measuredMuscles = new Set(measurements.map(measurement => measurement.muscle))

    if (measuredMuscles.size !== measurements.length) {
      throw new DuplicatedMeasuredMuscleError()
    }

    const dateUTC = input.date ? new Date(input.date) : new Date()
    dateUTC.setUTCHours(0, 0, 0, 0)

    const existentBodyMeasurementLog = await this.bodyMeasurementLogRepository.findOneByDate({
      userId,
      date: dateUTC,
    })

    if (existentBodyMeasurementLog) {
      throw new BodyMeasurementLogAlreadyExistsError()
    }

    const createdBodyMeasurementLog = await this.bodyMeasurementLogRepository.create({
      userId,
      date: dateUTC,
      measurements,
    })

    return {
      bodyMeasurementLog: BodyMeasurementLogPresenter.toHttp({ bodyMeasurementLog: createdBodyMeasurementLog }),
    }
  }
}
