import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";

@Injectable()
export class GetHydrationLogUsecase {
  constructor(
    private readonly hydrationLog: HydrationLogService,
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(date?: Date) {
    let queryDate: Date;

    if (!date) {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      queryDate = today;
    } else {
      queryDate = date;
    }

    const userId = this.requestContext.getUserId();

    const hydrationLog = await this.hydrationLog.findOrCreate(userId, queryDate);
    const hydrationEntries = await this.hydrationEntryRepository.findMany(hydrationLog.id, userId);

    const timezone = this.requestContext.getTimezone();

    return {
      id: hydrationLog.id,
      date: hydrationLog.date.toLocaleDateString("pt-BR", { timeZone: "UTC" }),
      dailyGoalInMl: hydrationLog.dailyGoalInMl,
      totalConsumedInMl: hydrationLog.totalConsumedInMl,
      entries: hydrationEntries.map((entry) => ({
        id: entry.id,
        amountInMl: entry.amountInMl,
        time: entry.consumedAt.toLocaleTimeString("pt-BR", {
          timeZone: timezone,
        }),
      })),
    };
  }
}
