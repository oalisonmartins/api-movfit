import { Injectable } from "@nestjs/common"
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { listCalendarDays } from "src/shared/utils/list-calendar-days.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import {
  FindOrCreateHydrationLogInput,
  FindOrCreateManyHydrationLogsInput,
  FindOrCreateTodayHydrationLogInput,
} from "./types/hydration-log-service.type"

@Injectable()
export class HydrationLogService {
  constructor(
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationGoalCalculator: HydrationGoalCalculator,
  ) {}

  async findOrCreate({ userId, date }: FindOrCreateHydrationLogInput) {
    const normalizedDate = toCalendarDay(date)

    const existentHydrationLog = await this.hydrationLogRepository.findOneByDate({
      userId,
      date: normalizedDate,
    })

    if (existentHydrationLog) {
      return existentHydrationLog
    }

    const hydrationDailyGoalInMl = await this.hydrationGoalCalculator.calculate()

    return this.hydrationLogRepository.create({
      userId,
      data: {
        dailyGoalInMl: hydrationDailyGoalInMl,
        date: normalizedDate,
      },
    })
  }

  async findOrCreateToday({ userId, timezone }: FindOrCreateTodayHydrationLogInput) {
    return this.findOrCreate({ userId, date: getTodayInTimezone(timezone) })
  }

  async findOrCreateMany({ userId, range: { from, to } }: FindOrCreateManyHydrationLogsInput) {
    const normalizedFrom = toCalendarDay(from)
    const normalizedTo = toCalendarDay(to)

    const inRangeDates = listCalendarDays({ from: normalizedFrom, to: normalizedTo })

    const existentHydrationLogs =
      (await this.hydrationLogRepository.findMany({
        userId,
        date: {
          from: normalizedFrom,
          to: normalizedTo,
        },
      })) ?? []

    const existentDatesSet = new Set(existentHydrationLogs.map(hydrationLog => hydrationLog.date.toISOString()))

    const missingDates = inRangeDates.filter(date => !existentDatesSet.has(date.toISOString()))

    if (missingDates.length === 0) {
      return existentHydrationLogs
    }

    const hydrationDailyGoalInMl = await this.hydrationGoalCalculator.calculate()

    const createdHydrationLogs = await Promise.all(
      missingDates.map(date =>
        this.hydrationLogRepository.create({
          userId,
          data: {
            dailyGoalInMl: hydrationDailyGoalInMl,
            date,
          },
        }),
      ),
    )

    const hydrationLogs = [...existentHydrationLogs, ...createdHydrationLogs]
    hydrationLogs.sort((a, b) => b.date.getTime() - a.date.getTime())

    return hydrationLogs
  }
}
