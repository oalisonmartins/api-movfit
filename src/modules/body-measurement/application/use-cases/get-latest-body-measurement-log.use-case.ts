import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { BodyMeasurementLogPresenter } from "../../http/presenters/body-measurement-log.presenter"
import { BodyMeasurementLogNotFoundError } from "../errors/body-measurement-log-not-found.error"
import { GetLatestBodyMeasurementLogOutput } from "../types/get-latest-body-measurement-log.type"

@Injectable()
export class GetLatestBodyMeasurementLogUseCase {
  constructor(
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetLatestBodyMeasurementLogOutput> {
    const userId = this.requestContext.getUserId()

    const bodyMeasurementLog = await this.bodyMeasurementLogRepository.findLatestByUserId({ userId })

    if (!bodyMeasurementLog) {
      throw new BodyMeasurementLogNotFoundError()
    }

    return {
      bodyMeasurementLog: BodyMeasurementLogPresenter.toHttp({
        bodyMeasurementLog,
        unitSystem: this.requestContext.getUnitSystem(),
      }),
    }
  }
}
