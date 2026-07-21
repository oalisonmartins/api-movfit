import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { GetHydrationLogResponse } from "../types/get-hydration-log.type"

@Injectable()
export class GetHydrationLogUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(date?: Date): Promise<GetHydrationLogResponse> {
    let queryDate: Date

    if (!date) {
      const today = new Date()
      today.setUTCHours(0, 0, 0, 0)

      queryDate = today
    } else {
      queryDate = date
    }

    const userId = this.requestContext.getUserId()

    const hydrationLog = await this.hydrationLogService.findOrCreate(userId, queryDate)
    const hydrationEntries = await this.hydrationEntryRepository.findMany(hydrationLog.id, userId)

    return {
      hydrationLog: {
        id: hydrationLog.id,
        userId: hydrationLog.userId,
        date: hydrationLog.date,
        targetConsumptionInMl: hydrationLog.dailyGoalInMl,
        totalConsumedInMl: hydrationLog.totalConsumedInMl,
        hydrationEntries: hydrationEntries.map(hydrationEntry => ({
          id: hydrationEntry.id,
          consumedAt: hydrationEntry.consumedAt,
          amountConsumedInMl: hydrationEntry.amountInMl,
        })),
      },
    }
  }
}
