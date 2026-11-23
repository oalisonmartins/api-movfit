import { Injectable } from "@nestjs/common"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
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

    const queryDate = date ?? getTodayInTimezone(this.requestContext.getTimezone())

    const hydrationLog = await this.hydrationLogService.findOrCreate({
      userId,
      timezone: this.requestContext.getTimezone(),
      date: queryDate,
    })

    return {
      hydrationLog: HydrationLogPresenter.toHttp({ hydrationLog, unitSystem: this.requestContext.getUnitSystem() }),
    }
  }
}
