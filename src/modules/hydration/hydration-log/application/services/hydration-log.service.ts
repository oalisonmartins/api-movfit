import { Injectable } from "@nestjs/common"
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"

@Injectable()
export class HydrationLogService {
  constructor(
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationGoalCalculator: HydrationGoalCalculator,
  ) {}

  async findOrCreateToday(userId: string) {
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)

    return this.findOrCreate(userId, today)
  }

  async findOrCreate(userId: string, date: Date) {
    const normalizedDate = new Date(date)
    normalizedDate.setUTCHours(0, 0, 0, 0)

    const existentHydrationLog = await this.hydrationLogRepository.findOne({ userId, date: normalizedDate })

    if (existentHydrationLog) {
      return existentHydrationLog
    }

    const hydrationDailyGoalInMl = await this.hydrationGoalCalculator.calculate(userId)

    return this.hydrationLogRepository.create(userId, {
      dailyGoalInMl: hydrationDailyGoalInMl,
      date: normalizedDate,
    })
  }

  async findOrCreateMany(userId: string, from: Date, to: Date) {
    const normalizedFrom = new Date(from)
    const normalizedTo = new Date(to)

    normalizedFrom.setUTCHours(0, 0, 0, 0)
    normalizedTo.setUTCHours(0, 0, 0, 0)

    const MS_PER_DAY = 1000 * 60 * 60 * 24
    const daysCount = Math.round((normalizedTo.getTime() - normalizedFrom.getTime()) / MS_PER_DAY) + 1

    const inRangeDates = Array.from({ length: daysCount }, (_, index) => {
      const date = new Date(normalizedFrom)
      date.setUTCDate(normalizedFrom.getUTCDate() + index)
      return date
    })

    const existentHydrationLogs =
      (await this.hydrationLogRepository.findMany(userId, normalizedFrom, normalizedTo)) ?? []

    const existentDatesSet = new Set(existentHydrationLogs.map(hydrationLog => hydrationLog.date.toISOString()))

    const missingDates = inRangeDates.filter(date => !existentDatesSet.has(date.toISOString()))

    if (missingDates.length === 0) {
      return existentHydrationLogs
    }

    const hydrationDailyGoalInMl = await this.hydrationGoalCalculator.calculate(userId)

    const createdHydrationLogs = await Promise.all(
      missingDates.map(date =>
        this.hydrationLogRepository.create(userId, {
          dailyGoalInMl: hydrationDailyGoalInMl,
          date,
        }),
      ),
    )

    const hydrationLogs = [...existentHydrationLogs, ...createdHydrationLogs]
    hydrationLogs.sort((a, b) => b.date.getTime() - a.date.getTime())

    return hydrationLogs
  }
}
