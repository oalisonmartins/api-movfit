import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"

import { NutritionEntryRepository } from "../../domain/repositories/nutrition-entry.repository"
import { NutritionEntriesPresenter } from "../../http/presenters/nutrition-entries.presenter"
import { GetNutritionEntriesInput, GetNutritionEntriesOutput } from "../types/get-nutrition-entries.type"

@Injectable()
export class GetNutritionEntriesUseCase {
  constructor(
    private readonly nutritionEntryRepository: NutritionEntryRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ from, to }: GetNutritionEntriesInput): Promise<GetNutritionEntriesOutput> {
    const userId = this.requestContext.getUserId()
    const language = this.requestContext.getLanguage() ?? "pt"

    const UTCFrom = new Date(from)
    const UTCTo = new Date(to)

    UTCFrom.setUTCHours(0, 0, 0, 0)
    UTCTo.setUTCHours(0, 0, 0, 0)

    const nutritionEntries = await this.nutritionEntryRepository.findMany({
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
      nutritionEntries: NutritionEntriesPresenter.toHttp({ nutritionEntries, language }),
    }
  }
}
