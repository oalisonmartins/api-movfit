import { Injectable } from "@nestjs/common"
import { HydrationGoalService } from "src/modules/hydration/application/services/hydration-goal.service"
import type {
  FrozenClimate,
  HydrationDayGoal,
} from "src/modules/hydration/application/types/hydration-goal-service.type"
import type { HydrationLog } from "src/modules/hydration/hydration-log/domain/entities/hydration-log.entity"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { listCalendarDays } from "src/shared/utils/list-calendar-days.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import {
  FindOrCreateHydrationLogInput,
  FindOrCreateManyHydrationLogsInput,
  FindOrCreateTodayHydrationLogInput,
} from "./types/hydration-log-service.type"

const GOAL_FIELDS = [
  "dailyGoalInMl",
  "baseGoalInMl",
  "trainingAdjustmentInMl",
  "reproductiveAdjustmentInMl",
  "climateAdjustmentInMl",
  "maxApparentTemperatureInCelsius",
] as const

const toFrozenClimate = (hydrationLog: HydrationLog | undefined): FrozenClimate | null =>
  hydrationLog === undefined || hydrationLog.climateAdjustmentInMl === null
    ? null
    : {
        climateAdjustmentInMl: hydrationLog.climateAdjustmentInMl,
        maxApparentTemperatureInCelsius: hydrationLog.maxApparentTemperatureInCelsius,
      }

/**
 * Registros de hidratação por dia. Dias passados ficam como foram gravados; o de hoje e os futuros têm a meta
 * recalculada a cada leitura (perfil, treino, saúde), exceto o ajuste de clima, que fica fixo depois de aplicado.
 */
@Injectable()
export class HydrationLogService {
  constructor(
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationGoalService: HydrationGoalService,
  ) {}

  private isCurrentOrUpcoming(hydrationLog: HydrationLog, timezone: string) {
    return hydrationLog.date.getTime() >= getTodayInTimezone(timezone).getTime()
  }

  private async syncDailyGoal(hydrationLog: HydrationLog, goal: HydrationDayGoal) {
    if (GOAL_FIELDS.every(field => hydrationLog[field] === goal[field])) {
      return hydrationLog
    }

    return this.hydrationLogRepository.updateDailyGoal({
      id: hydrationLog.id,
      userId: hydrationLog.userId,
      dailyGoalInMl: goal.dailyGoalInMl,
      baseGoalInMl: goal.baseGoalInMl,
      trainingAdjustmentInMl: goal.trainingAdjustmentInMl,
      reproductiveAdjustmentInMl: goal.reproductiveAdjustmentInMl,
      climateAdjustmentInMl: goal.climateAdjustmentInMl,
      maxApparentTemperatureInCelsius: goal.maxApparentTemperatureInCelsius,
    })
  }

  private createFromGoal(userId: string, goal: HydrationDayGoal) {
    return this.hydrationLogRepository.create({
      userId,
      data: {
        date: goal.date,
        dailyGoalInMl: goal.dailyGoalInMl,
        baseGoalInMl: goal.baseGoalInMl,
        trainingAdjustmentInMl: goal.trainingAdjustmentInMl,
        reproductiveAdjustmentInMl: goal.reproductiveAdjustmentInMl,
        climateAdjustmentInMl: goal.climateAdjustmentInMl,
        maxApparentTemperatureInCelsius: goal.maxApparentTemperatureInCelsius,
      },
    })
  }

  async findOrCreate({ userId, date, timezone }: FindOrCreateHydrationLogInput) {
    const normalizedDate = toCalendarDay(date)

    const existentHydrationLog = await this.hydrationLogRepository.findOneByDate({
      userId,
      date: normalizedDate,
    })

    if (existentHydrationLog && !this.isCurrentOrUpcoming(existentHydrationLog, timezone)) {
      return existentHydrationLog
    }

    const [goal] = await this.hydrationGoalService.calculateForDays({
      userId,
      timezone,
      days: [{ date: normalizedDate, frozenClimate: toFrozenClimate(existentHydrationLog ?? undefined) }],
    })

    if (existentHydrationLog) {
      return this.syncDailyGoal(existentHydrationLog, goal)
    }

    return this.createFromGoal(userId, goal)
  }

  async findOrCreateToday({ userId, timezone }: FindOrCreateTodayHydrationLogInput) {
    return this.findOrCreate({ userId, date: getTodayInTimezone(timezone), timezone })
  }

  async findOrCreateMany({ userId, timezone, range: { from, to } }: FindOrCreateManyHydrationLogsInput) {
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
    const logsToSync = existentHydrationLogs.filter(hydrationLog => this.isCurrentOrUpcoming(hydrationLog, timezone))

    if (missingDates.length === 0 && logsToSync.length === 0) {
      return existentHydrationLogs
    }

    const goals = await this.hydrationGoalService.calculateForDays({
      userId,
      timezone,
      days: [
        ...logsToSync.map(hydrationLog => ({ date: hydrationLog.date, frozenClimate: toFrozenClimate(hydrationLog) })),
        ...missingDates.map(date => ({ date, frozenClimate: null })),
      ],
    })
    const goalsByDate = new Map(goals.map(goal => [goal.date.getTime(), goal]))
    const goalFor = (date: Date): HydrationDayGoal => {
      const goal = goalsByDate.get(date.getTime())

      if (goal === undefined) {
        throw new Error(`Meta de hidratação não calculada para ${date.toISOString()}`)
      }

      return goal
    }

    const syncedHydrationLogs = await Promise.all(
      existentHydrationLogs.map(hydrationLog =>
        this.isCurrentOrUpcoming(hydrationLog, timezone)
          ? this.syncDailyGoal(hydrationLog, goalFor(hydrationLog.date))
          : hydrationLog,
      ),
    )

    const createdHydrationLogs = await Promise.all(missingDates.map(date => this.createFromGoal(userId, goalFor(date))))

    const hydrationLogs = [...syncedHydrationLogs, ...createdHydrationLogs]
    hydrationLogs.sort((a, b) => b.date.getTime() - a.date.getTime())

    return hydrationLogs
  }
}
