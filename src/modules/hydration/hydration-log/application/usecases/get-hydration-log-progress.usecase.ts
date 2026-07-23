import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import {
  HydrationLogProgressHttpOutput,
  HydrationLogProgressPresenter,
} from "../../http/presenters/hydration-log-progress.presenter"
import { GetHydrationLogProgressRequest } from "../types/get-hydration-log-progress.type"

@Injectable()
export class GetHydrationLogProgressUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly hydrationLog: HydrationLogService,
  ) {}

  async execute({ date }: GetHydrationLogProgressRequest): Promise<HydrationLogProgressHttpOutput> {
    const userId = this.requestContext.getUserId()

    const queryDate = date ?? new Date()
    queryDate.setUTCHours(0, 0, 0, 0)

    const hydrationLog = await this.hydrationLog.findOrCreate(userId, queryDate)

    return HydrationLogProgressPresenter.toHttp({ hydrationLog })
  }
}
