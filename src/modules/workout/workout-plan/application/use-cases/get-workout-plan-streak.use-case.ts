import { tz } from "@date-fns/tz"
import { Injectable } from "@nestjs/common"
import { differenceInCalendarDays } from "date-fns"
import { RequestContextService } from "src/shared/context/request-context.service"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { getDayStartInTimezone } from "src/shared/utils/get-day-start-in-timezone.util"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import { WorkoutDayRepository } from "../../domain/repositories/workout-day.repository"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutSessionRepository } from "../../domain/repositories/workout-session.repository"
import { InvalidWorkoutStreakPeriodError } from "../errors/invalid-workout-streak-period.error"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { WorkoutStreakPeriodTooLongError } from "../errors/workout-streak-period-too-long.error"
import { GetWorkoutPlanStreakInput } from "../types/get-workout-plan-streak.type"
import { WorkoutPlanStreak } from "../types/workout-plan-streak.type"
import { buildWorkoutStreakDays } from "../utils/build-workout-streak-days.util"
import { calculateWorkoutStreakMetrics } from "../utils/calculate-workout-streak-metrics.util"

const DEFAULT_PERIOD_IN_DAYS = 7
const MAX_PERIOD_IN_DAYS = 366

@Injectable()
export class GetWorkoutPlanStreakUseCase {
  constructor(
    private readonly workoutPlanRepository: WorkoutPlanRepository,
    private readonly workoutDayRepository: WorkoutDayRepository,
    private readonly workoutSessionRepository: WorkoutSessionRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetWorkoutPlanStreakInput): Promise<WorkoutPlanStreak> {
    const userId = this.requestContext.getUserId()
    const timezone = this.requestContext.getTimezone()

    const workoutPlan = await this.workoutPlanRepository.findOneById(userId, input.workoutPlanId)

    if (workoutPlan === null) {
      throw new WorkoutPlanNotFoundError()
    }

    const today = getTodayInTimezone(timezone)
    const to = input.to ? toCalendarDay(input.to) : today
    const from = input.from
      ? toCalendarDay(input.from)
      : addCalendarDays({ day: to, amount: -(DEFAULT_PERIOD_IN_DAYS - 1) })

    if (from.getTime() > to.getTime()) {
      throw new InvalidWorkoutStreakPeriodError()
    }

    if (differenceInCalendarDays(to, from, { in: tz("UTC") }) + 1 > MAX_PERIOD_IN_DAYS) {
      throw new WorkoutStreakPeriodTooLongError(MAX_PERIOD_IN_DAYS)
    }

    const planStartDay = toCalendarDayInTimezone({
      date: workoutPlan.createdAt,
      timezone,
    })
    const evaluatedFrom = from.getTime() < planStartDay.getTime() ? planStartDay : from

    if (evaluatedFrom.getTime() > to.getTime()) {
      return {
        from,
        to,
        days: [],
        ...calculateWorkoutStreakMetrics([]),
      }
    }

    const [workoutDays, workoutSessions] = await Promise.all([
      this.workoutDayRepository.findManyByWorkoutPlanId({
        userId,
        workoutPlanId: workoutPlan.id,
      }),
      this.workoutSessionRepository.findManyCompletedByPeriod({
        userId,
        workoutPlanId: workoutPlan.id,
        from: getDayStartInTimezone({
          day: evaluatedFrom,
          timezone,
        }),
        to: getDayStartInTimezone({
          day: addCalendarDays({ day: to, amount: 1 }),
          timezone,
        }),
      }),
    ])

    const days = buildWorkoutStreakDays({
      from: evaluatedFrom,
      to,
      today,
      timezone,
      workoutDays,
      completedAtDates: workoutSessions.flatMap(({ completedAt }) => completedAt ?? []),
    })

    return {
      from,
      to,
      days,
      ...calculateWorkoutStreakMetrics(days),
    }
  }
}
