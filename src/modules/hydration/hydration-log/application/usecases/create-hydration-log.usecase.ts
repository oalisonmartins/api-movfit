import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationLogService } from "../services/hydration-log.service"
import { CreateHydrationLogResponse } from "../types/create-hydration-log.type"

@Injectable()
export class CreateHydrationLogUseCase {
  constructor(
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<CreateHydrationLogResponse> {
    const userId = this.requestContext.getUserId()

    const createdHydrationLog = await this.hydrationLogService.findOrCreateToday(userId)

    return {
      hydrationLog: {
        id: createdHydrationLog.id,
        userId: createdHydrationLog.userId,
        date: createdHydrationLog.date,
        targetConsumptionInMl: createdHydrationLog.dailyGoalInMl,
        totalConsumedInMl: createdHydrationLog.totalConsumedInMl,
      },
    }
  }
}
