import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DailyStepCountRepository } from "../../domain/repositories/daily-step-count.repository"

@Injectable()
export class DeleteDailyStepCountsUseCase {
  constructor(
    private readonly dailyStepCountRepository: DailyStepCountRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    await this.dailyStepCountRepository.deleteAllByUserId(this.requestContext.getUserId())
  }
}
