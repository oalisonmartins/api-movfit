import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"

interface CreateWeightLogInput {
  weightInKg: number
  date: Date
}

@Injectable()
export class CreateWeightLogUseCase {
  constructor(
    private readonly weightLogRepository: WeightLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateWeightLogInput) {
    const userId = this.requestContext.getUserId()

    const dateUTC = new Date(input.date)
    dateUTC.setUTCHours(0, 0, 0, 0)

    return this.weightLogRepository.create({
      userId,
      weightInKg: input.weightInKg,
      date: dateUTC,
    })
  }
}
