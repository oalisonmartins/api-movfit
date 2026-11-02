import { Injectable } from "@nestjs/common"
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service"
import type { HydrationLog } from "src/modules/hydration/hydration-log/domain/entities/hydration-log.entity"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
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
    private readonly requestContext: RequestContextService,
  ) {}

  private isCurrentOrUpcoming(hydrationLog: HydrationLog) {
    const today = getTodayInTimezone(this.requestContext.getTimezone())

    return hydrationLog.date.getTime() >= today.getTime()
  }

  private async syncDailyGoal(hydrationLog: HydrationLog, dailyGoalInMl: number) {
    if (hydrationLog.dailyGoalInMl === dailyGoalInMl) {
      return hydrationLog
    }

    return this.hydrationLogRepository.updateDailyGoal({
      id: hydrationLog.id,
      userId: hydrationLog.userId,
      dailyGoalInMl,
    })
  }

  async findOrCreate({ userId, date }: FindOrCreateHydrationLogInput) {
    const normalizedDate = toCalendarDay(date)

    const existentHydrationLog = await this.hydrationLogRepository.findOneByDate({
      userId,
      date: normalizedDate,
    })

    if (existentHydrationLog && !this.isCurrentOrUpcoming(existentHydrationLog)) {
      return existentHydrationLog
    }

    const hydrationDailyGoalInMl = await this.hydrationGoalCalculator.calculate()

    if (existentHydrationLog) {
      return this.syncDailyGoal(existentHydrationLog, hydrationDailyGoalInMl)
    }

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

    const hasCurrentOrUpcomingLog = existentHydrationLogs.some(hydrationLog => this.isCurrentOrUpcoming(hydrationLog))

    if (missingDates.length === 0 && !hasCurrentOrUpcomingLog) {
      return existentHydrationLogs
    }

    const hydrationDailyGoalInMl = await this.hydrationGoalCalculator.calculate()

    const syncedHydrationLogs = await Promise.all(
      existentHydrationLogs.map(hydrationLog =>
        this.isCurrentOrUpcoming(hydrationLog)
          ? this.syncDailyGoal(hydrationLog, hydrationDailyGoalInMl)
          : hydrationLog,
      ),
    )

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

    const hydrationLogs = [...syncedHydrationLogs, ...createdHydrationLogs]
    hydrationLogs.sort((a, b) => b.date.getTime() - a.date.getTime())

    return hydrationLogs
  }
}
