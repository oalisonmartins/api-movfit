import { Injectable } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { HydrationLogService } from 'src/modules/hydration/hydration-log/application/services/hydration-log.service'

@Injectable()
export class GetHydrationProgressUsecase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly hydrationLog: HydrationLogService,
  ) {}

  async execute() {
    const userId = this.requestContext.getUserId()

    const hydrationLog = await this.hydrationLog.findOrCreateToday(userId)

    return {
      date: hydrationLog.date.toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
      dailyGoalInMl: hydrationLog.dailyGoalInMl,
      totalConsumedInMl: hydrationLog.totalConsumedInMl,
      totalRemainingInMl: Math.max(0, hydrationLog.dailyGoalInMl - hydrationLog.totalConsumedInMl),
      totalConsumedPercent: Number(
        (hydrationLog.totalConsumedInMl / hydrationLog.dailyGoalInMl).toFixed(2),
      ),
    }
  }
}
