import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";

import { NutritionEntryRepository } from "../../domain/repositories/nutrition-entry.repository";

@Injectable()
export class GetNutritionEntriesUsecase {
  constructor(
    private readonly nutritionEntryRepository: NutritionEntryRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async execute(from: Date, to: Date) {
    const userId = this.requestContext.getUserId();

    const normalizedFrom = new Date(from);
    const normalizedTo = new Date(to);

    normalizedFrom.setUTCHours(0, 0, 0, 0);
    normalizedTo.setUTCHours(0, 0, 0, 0);

    const nutritionEntries = await this.nutritionEntryRepository.findManyWhere({
      userId,
      consumedAt: {
        gte: normalizedFrom,
        lte: normalizedTo,
      },
    });

    if (nutritionEntries.length === 0) {
      return {
        nutritionEntries: [],
      };
    }

    return { nutritionEntries };
  }
}
