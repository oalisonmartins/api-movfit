import { Injectable } from "@nestjs/common"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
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

    const queryDate = input.date ?? getTodayInTimezone(this.requestContext.getTimezone())

    const hydrationLog = await this.hydrationLog.findOrCreate({
      userId,
      timezone: this.requestContext.getTimezone(),
      date: queryDate,
    })

    return HydrationProgressPresenter.toHttp({
      hydrationLog,
      unitSystem: this.requestContext.getUnitSystem(),
    })
  }
}
