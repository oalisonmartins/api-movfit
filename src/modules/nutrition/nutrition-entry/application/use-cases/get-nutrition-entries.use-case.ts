import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { getDayStartInTimezone } from "src/shared/utils/get-day-start-in-timezone.util"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { resolveBoundedDateRange } from "src/shared/utils/resolve-bounded-date-range.util"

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

    const timezone = this.requestContext.getTimezone()
    const unitSystem = this.requestContext.getUnitSystem()

    const range = resolveBoundedDateRange({ from, to, today: getTodayInTimezone(timezone) })

    const nutritionEntries = await this.nutritionEntryRepository.findMany({
      userId,
      consumedAt: {
        gte: getDayStartInTimezone({ day: range.from, timezone }),
        lt: getDayStartInTimezone({ day: addCalendarDays({ day: range.to, amount: 1 }), timezone }),
      },
    })

    if (!nutritionEntries.length) {
      return {
        unitSystem,
        nutritionEntries: [],
      }
    }

    return {
      unitSystem,
      nutritionEntries: NutritionEntriesPresenter.toHttp({ nutritionEntries, language, unitSystem }),
    }
  }
}
