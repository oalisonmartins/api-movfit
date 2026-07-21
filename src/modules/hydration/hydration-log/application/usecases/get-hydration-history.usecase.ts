import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { GetHydrationLogHistoryResponse } from "../types/get-hydration-log-history.type"

/* TODO: Pensar na possível refatoração: 
  - Mudar de: "GetHydrationLogHistory" para: "GetLast7DaysHydrationLogs"
*/

@Injectable()
export class GetHydrationLogHistoryUseCase {
  constructor(
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(from: Date, to: Date): Promise<GetHydrationLogHistoryResponse> {
    const userId = this.requestContext.getUserId()

    const hydrationLogs = await this.hydrationLogRepository.findMany(userId, from, to)

    if (!hydrationLogs) {
      return {
        hydrationLogs: [],
      }
    }

    const hydrationEntriesMap = new Map(
      await Promise.all(
        hydrationLogs.map(async hydrationLog => {
          const hydrationEntries = await this.hydrationEntryRepository.findMany(hydrationLog.id, userId)

          return [hydrationLog.id, hydrationEntries] as const
        }),
      ),
    )

    return {
      hydrationLogs: hydrationLogs.map(hydrationLog => ({
        id: hydrationLog.id,
        userId: hydrationLog.userId,
        date: hydrationLog.date,
        targetConsumptionInMl: hydrationLog.dailyGoalInMl,
        totalConsumedInMl: hydrationLog.totalConsumedInMl,
        hydrationEntries: (hydrationEntriesMap.get(hydrationLog.id) ?? []).map(hydrationEntry => ({
          id: hydrationEntry.id,
          consumedAt: hydrationEntry.consumedAt,
          amountConsumedInMl: hydrationEntry.amountInMl,
        })),
      })),
    }
  }
}
