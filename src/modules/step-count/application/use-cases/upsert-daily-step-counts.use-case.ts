import { Injectable } from "@nestjs/common"
import { subDays } from "date-fns"
import { RequestContextService } from "src/shared/context/request-context.service"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { DailyStepCountRepository } from "../../domain/repositories/daily-step-count.repository"
import { InvalidStepCountDaysError } from "../errors/invalid-step-count-days.error"
import type { UpsertDailyStepCountsUseCaseInput } from "../types/upsert-daily-step-counts.type"

const MAX_DAYS_IN_THE_PAST = 60

/** Recebe o total de passos por dia lido do aparelho; reenviar um dia substitui o valor. */
@Injectable()
export class UpsertDailyStepCountsUseCase {
  constructor(
    private readonly dailyStepCountRepository: DailyStepCountRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpsertDailyStepCountsUseCaseInput): Promise<void> {
    const userId = this.requestContext.getUserId()
    const today = getTodayInTimezone(this.requestContext.getTimezone())
    const oldestAllowedDay = subDays(today, MAX_DAYS_IN_THE_PAST)

    const days = input.days.map(day => ({ ...day, date: toCalendarDay(day.date) }))
    const dates = days.map(day => day.date.getTime())

    const hasInvalidDay =
      new Set(dates).size !== dates.length ||
      dates.some(date => date > today.getTime() || date < oldestAllowedDay.getTime())

    if (hasInvalidDay) {
      throw new InvalidStepCountDaysError()
    }

    await this.dailyStepCountRepository.upsertMany({ userId, days })
  }
}
