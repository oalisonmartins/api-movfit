import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { HydrationEntriesHistoryPresenter } from "../../http/presenters/hydration-entries-history.presenter"
import { GetHydrationEntriesHistoryRequest } from "../types/get-hydration-entries-history.type"

@Injectable()
export class GetHydrationEntriesHistoryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ from, to }: GetHydrationEntriesHistoryRequest) {
    const userId = this.requestContext.getUserId()

    const today = new Date()

    const fromDate = from ?? new Date(today)
    const toDate = to ?? new Date(today)

    fromDate.setUTCHours(0, 0, 0, 0)
    toDate.setUTCHours(0, 0, 0, 0)

    !from && fromDate.setDate(today.getDate() - 7)

    const hydrationLogs = await this.hydrationLogService.findOrCreateMany(userId, fromDate, toDate)

    const hydrationEntriesMap = new Map<string, HydrationEntry[]>()

    for (const hydrationLog of hydrationLogs) {
      const hydrationEntries = await this.hydrationEntryRepository.findMany(hydrationLog.id, userId)

      if (hydrationEntries.length > 0) {
        hydrationEntriesMap.set(hydrationLog.id, hydrationEntries)
      }
    }

    return HydrationEntriesHistoryPresenter.toHttp({ hydrationEntries: hydrationEntriesMap })
  }
}
