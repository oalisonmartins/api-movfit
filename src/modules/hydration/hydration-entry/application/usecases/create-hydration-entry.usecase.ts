import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationEntryPresenter } from "../../http/presenters/hydration-entry.presenter"
import { CreateHydrationEntryRequest, CreateHydrationEntryResponse } from "../types/create-hydration-entry.type"

@Injectable()
export class CreateHydrationEntryUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({
    amountConsumedInMl,
    dateOfConsumption,
  }: CreateHydrationEntryRequest): Promise<CreateHydrationEntryResponse> {
    const userId = this.requestContext.getUserId()

    const date = dateOfConsumption ?? new Date()
    date.setUTCHours(0, 0, 0, 0)

    const hydrationLog = await this.hydrationLogService.findOrCreate(userId, date)

    const hydrationEntry = await this.hydrationEntryRepository.create(userId, {
      hydrationLogId: hydrationLog.id,
      amountConsumedInMl: amountConsumedInMl,
      consumedAt: date,
    })

    return {
      hydrationEntry: HydrationEntryPresenter.toHttp({ hydrationEntry }),
    }
  }
}
