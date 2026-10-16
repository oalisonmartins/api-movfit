import { Injectable } from "@nestjs/common"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import {
  HydrationProgressHttpOutput,
  HydrationProgressPresenter,
} from "../../http/presenters/hydration-progress.presenter"
import { GetHydrationLogProgressInput } from "../types/get-hydration-log-progress.type"

@Injectable()
export class GetHydrationProgressUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly hydrationLog: HydrationLogService,
  ) {}

  async execute(input: GetHydrationLogProgressInput): Promise<HydrationProgressHttpOutput> {
    const userId = this.requestContext.getUserId()

    const queryDate = input.date ?? new Date()
    queryDate.setUTCHours(0, 0, 0, 0)

    const hydrationLog = await this.hydrationLog.findOrCreate({
      userId,
      date: queryDate,
    })

    return HydrationProgressPresenter.toHttp({
      hydrationLog,
    })
  }
}
