import { Injectable } from "@nestjs/common";
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service";
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository";

@Injectable()
export class HydrationLogService {
  constructor(
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationGoalCalculator: HydrationGoalCalculator
  ) {}

  async findOrCreateToday(userId: string) {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const existentHydrationLog = await this.hydrationLogRepository.findOne(
      userId,
      today
    );

    if (existentHydrationLog) {
      return existentHydrationLog;
    }

    const hydrationDailyGoalInMl =
      await this.hydrationGoalCalculator.calculate(userId);

    return this.hydrationLogRepository.create(userId, {
      dailyGoalInMl: hydrationDailyGoalInMl,
      date: today,
    });
  }

  async findOrCreate(userId: string, date: Date) {
    const existentHydrationLog = await this.hydrationLogRepository.findOne(
      userId,
      date
    );

    if (existentHydrationLog) {
      return existentHydrationLog;
    }

    const hydrationDailyGoalInMl =
      await this.hydrationGoalCalculator.calculate(userId);

    return this.hydrationLogRepository.create(userId, {
      dailyGoalInMl: hydrationDailyGoalInMl,
      date,
    });
  }
}
