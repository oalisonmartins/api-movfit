import { Injectable } from "@nestjs/common"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HydrationLogsHistoryPresenter } from "../../http/presenters/hydration-logs-history.presenter"
import { HydrationLogService } from "../services/hydration-log.service"
import { GetHydrationLogsHistoryInput, GetHydrationLogsHistoryOutput } from "../types/get-hydration-logs-history.type"

@Injectable()
export class GetHydrationLogsHistoryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService,
  ) {}

  async execute(input: GetHydrationLogsHistoryInput): Promise<GetHydrationLogsHistoryOutput> {
    const userId = this.requestContext.getUserId()

    const today = new Date()

    const fromDate = input.from ?? new Date(today)
    const toDate = input.to ?? new Date(today)

    fromDate.setUTCHours(0, 0, 0, 0)
    toDate.setUTCHours(23, 59, 59, 999)

    !input.from && fromDate.setDate(today.getDate() - 7)

    const hydrationLogs = await this.hydrationLogService.findOrCreateMany({
      userId,
      range: {
        from: fromDate,
        to: toDate,
      },
    })

    const hydrationEntries = new Map(
      await Promise.all(
        hydrationLogs.map(async hydrationLog => {
          const hydrationEntries = await this.hydrationEntryRepository.findMany({
            userId,
            hydrationLogId: hydrationLog.id,
          })

          return [hydrationLog.id, hydrationEntries] as const
        }),
      ),
    )

    return {
      hydrationLogs: HydrationLogsHistoryPresenter.toHttp({ hydrationLogs, hydrationEntries }),
    }
  }
}
