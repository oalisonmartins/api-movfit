import { Injectable } from "@nestjs/common"
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { FindOrCreateHydrationLogInput, FindOrCreateManyHydrationLogsInput } from "./types/hydration-log-service.type"

@Injectable()
export class HydrationLogService {
  constructor(
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationGoalCalculator: HydrationGoalCalculator,
  ) {}

  async findOrCreate({ userId, date }: FindOrCreateHydrationLogInput) {
    const normalizedDate = new Date(date)
    normalizedDate.setUTCHours(0, 0, 0, 0)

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

  async findOrCreateToday({ userId }: Omit<FindOrCreateHydrationLogInput, "date">) {
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)

    return this.findOrCreate({ userId, date: today })
  }

  async findOrCreateMany({ userId, range: { from, to } }: FindOrCreateManyHydrationLogsInput) {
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
