import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service";
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository";

@Injectable()
export class CreateHydrationLogUsecase {
  constructor(
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationGoalCalculator: HydrationGoalCalculator
  ) {}

  async execute() {
    const userId = this.requestContext.getUserId();

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const todayHydrationLog = await this.hydrationLogRepository.findOne(
      userId,
      today
    );

    if (todayHydrationLog) {
      return { hydrationGoalInMl: todayHydrationLog.dailyGoalInMl };
    }

    const hydrationGoal = await this.hydrationGoalCalculator.calculate(userId);

    await this.hydrationLogRepository.create(userId, {
      dailyGoalInMl: hydrationGoal,
      date: today,
    });

    return { hydrationGoalInMl: hydrationGoal };
  }
}
