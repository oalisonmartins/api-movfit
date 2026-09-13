import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { WeightLogPresenter } from "../../http/presenters/weight-log.presenter"
import { CreateWeightLogInput, CreateWeightLogOutput } from "../types/create-weight-log.type"

@Injectable()
export class CreateWeightLogUseCase {
  constructor(
    private readonly weightLogRepository: WeightLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateWeightLogInput): Promise<CreateWeightLogOutput> {
    const userId = this.requestContext.getUserId()

    const dateUTC = new Date(input.date)
    dateUTC.setUTCHours(0, 0, 0, 0)

    const weightLog = await this.weightLogRepository.create({
      userId,
      weightInKg: input.weightInKg,
      date: dateUTC,
    })

    return { weightLog: WeightLogPresenter.toHttp({ weightLog }) }
  }
}
