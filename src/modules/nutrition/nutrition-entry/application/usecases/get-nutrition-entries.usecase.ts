import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"

import { NutritionEntryRepository } from "../../domain/repositories/nutrition-entry.repository"

@Injectable()
export class GetNutritionEntriesUsecase {
  constructor(
    private readonly nutritionEntryRepository: NutritionEntryRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(from: Date, to: Date) {
    const userId = this.requestContext.getUserId()

    const UTCFrom = new Date(from)
    const UTCTo = new Date(to)

    UTCFrom.setUTCHours(0, 0, 0, 0)
    UTCTo.setUTCHours(0, 0, 0, 0)

    const nutritionEntries = await this.nutritionEntryRepository.findManyWhere({
      userId,
      consumedAt: {
        gte: UTCFrom,
        lte: UTCTo,
      },
    })

    if (!nutritionEntries.length) {
      return {
        nutritionEntries: [],
      }
    }

    return {
      nutritionEntries,
    }
  }
}
