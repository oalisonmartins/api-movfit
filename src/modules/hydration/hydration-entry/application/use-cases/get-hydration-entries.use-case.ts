import { Injectable } from "@nestjs/common"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { HydrationEntriesPresenter } from "../../http/presenters/hydration-entries.presenter"
import { GetHydrationEntriesInput, GetHydrationEntriesOutput } from "../types/get-hydration-entries.type"

@Injectable()
export class GetHydrationEntriesUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetHydrationEntriesInput): Promise<GetHydrationEntriesOutput> {
    const userId = this.requestContext.getUserId()

    const today = new Date()

    const fromDate = input.from ?? new Date(today)
    const toDate = input.to ?? new Date(today)

    fromDate.setUTCHours(0, 0, 0, 0)
    toDate.setUTCHours(0, 0, 0, 0)

    !input.from && fromDate.setDate(today.getDate() - 7)

    const hydrationLogs = await this.hydrationLogService.findOrCreateMany({
      userId,
      range: {
        from: fromDate,
        to: toDate,
      },
    })
    const hydrationEntriesMap = new Map<string, HydrationEntry[]>()

    for (const hydrationLog of hydrationLogs) {
      const hydrationEntries = await this.hydrationEntryRepository.findMany({
        userId,
        hydrationLogId: hydrationLog.id,
      })

      if (hydrationEntries.length > 0) {
        hydrationEntriesMap.set(hydrationLog.id, hydrationEntries)
      }
    }

    return {
      hydrationEntries: HydrationEntriesPresenter.toHttp({
        hydrationEntries: hydrationEntriesMap,
      }),
    }
  }
}
