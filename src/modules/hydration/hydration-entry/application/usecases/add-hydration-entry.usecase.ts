import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";

import { AddHydrationEntryOutput } from "../types/add-hydration-entry.type";

@Injectable()
export class AddHydrationEntryUsecase {
  constructor(
    private readonly hydrationEntryRepository: HydrationEntryRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(amountConsumedInMl: number): Promise<AddHydrationEntryOutput> {
    const userId = this.requestContext.getUserId();

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const hydrationLog = await this.hydrationLogService.findOrCreate(userId, today);

    const hydrationEntry = await this.hydrationEntryRepository.create(userId, {
      hydrationLogId: hydrationLog.id,
      amountConsumedInMl: amountConsumedInMl,
      consumedAt: today,
    });

    return {
      hydrationEntry: {
        id: hydrationEntry.id,
        amountConsumedInMl: hydrationEntry.amountInMl,
        consumedAt: hydrationEntry.consumedAt,
      },
    };
  }
}
