import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { HydrationLogsHistoryPresenter } from "../../http/presenters/hydration-logs-history.presenter"
import { HydrationLogService } from "../services/hydration-log.service"
import {
  GetHydrationLogsHistoryRequest,
  GetHydrationLogsHistoryResponse,
} from "../types/get-hydration-logs-history.type"

@Injectable()
export class GetHydrationLogsHistoryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService,
  ) {}

  async execute({ from, to }: GetHydrationLogsHistoryRequest): Promise<GetHydrationLogsHistoryResponse> {
    const userId = this.requestContext.getUserId()

    const today = new Date()

    const fromDate = from ?? new Date(today)
    const toDate = to ?? new Date(today)

    fromDate.setUTCHours(0, 0, 0, 0)
    toDate.setUTCHours(0, 0, 0, 0)

    !from && fromDate.setDate(today.getDate() - 7)

    const hydrationLogs = await this.hydrationLogService.findOrCreateMany(userId, fromDate, toDate)

    const hydrationEntries = new Map(
      await Promise.all(
        hydrationLogs.map(async hydrationLog => {
          const hydrationEntries = await this.hydrationEntryRepository.findMany(hydrationLog.id, userId)

          return [hydrationLog.id, hydrationEntries] as const
        }),
      ),
    )

    return {
      hydrationLogs: HydrationLogsHistoryPresenter.toHttp({ hydrationLogs, hydrationEntries }),
    }
  }
}
