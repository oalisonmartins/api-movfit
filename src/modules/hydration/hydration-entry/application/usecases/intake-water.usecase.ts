import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";

@Injectable()
export class IntakeWaterUseCase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly requestContext: RequestContextService,
    private readonly hydrationLogService: HydrationLogService
  ) {}

  async execute(amountInMl: number) {
    const userId = this.requestContext.getUserId();

    const hydrationLog = await this.hydrationLogService.findOrCreateToday(userId);

    const hydrationEntry = await this.hydrationEntryRepository.create(userId, {
      hydrationLogId: hydrationLog.id,
      amountInMl,
    });

    return {
      id: hydrationEntry.id,
      amountInMl: hydrationEntry.amountInMl,
      date: hydrationLog.date.toLocaleDateString("pt-BR", { timeZone: "UTC" }),
    };
  }
}
