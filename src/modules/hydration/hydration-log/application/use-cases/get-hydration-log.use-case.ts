import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationLogPresenter } from "../../http/presenters/hydration-log.presenter"
import { GetHydrationLogInput, GetHydrationLogOutput } from "../types/get-hydration-log.type"

@Injectable()
export class GetHydrationLogUseCase {
  constructor(
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ date }: GetHydrationLogInput): Promise<GetHydrationLogOutput> {
    const userId = this.requestContext.getUserId()

    const queryDate = date ?? new Date()
    queryDate.setUTCHours(0, 0, 0, 0)

    const hydrationLog = await this.hydrationLogService.findOrCreate({
      userId,
      date: queryDate,
    })

    return {
      hydrationLog: HydrationLogPresenter.toHttp({ hydrationLog }),
    }
  }
}
