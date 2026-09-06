import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationLogProgressPresenter } from "../../http/presenters/hydration-log-progress.presenter"
import { GetHydrationLogProgressInput, GetHydrationLogProgressOutput } from "../types/get-hydration-log-progress.type"

@Injectable()
export class GetHydrationLogProgressUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly hydrationLog: HydrationLogService,
  ) {}

  async execute(input: GetHydrationLogProgressInput): Promise<GetHydrationLogProgressOutput> {
    const userId = this.requestContext.getUserId()

    const queryDate = input.date ?? new Date()
    queryDate.setUTCHours(0, 0, 0, 0)

    const hydrationLog = await this.hydrationLog.findOrCreate({
      userId,
      date: queryDate,
    })

    return {
      hydrationLog: HydrationLogProgressPresenter.toHttp({
        hydrationLog,
      }),
    }
  }
}
