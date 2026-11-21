import { tz } from "@date-fns/tz"
import { Injectable } from "@nestjs/common"
import { differenceInCalendarDays } from "date-fns"
import { RequestContextService } from "src/shared/context/request-context.service"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { getDayStartInTimezone } from "src/shared/utils/get-day-start-in-timezone.util"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import type { CompletedWorkoutSession } from "../../domain/entities/completed-workout-session.entity"
import { CompletedWorkoutSessionRepository } from "../../domain/repositories/completed-workout-session.repository"
import { InvalidWorkoutSessionsRangeError } from "../errors/invalid-workout-sessions-range.error"
import type { GetWorkoutSessionsInput } from "../types/get-workout-sessions.type"

const DEFAULT_RANGE_IN_DAYS = 90
const MAX_RANGE_IN_DAYS = 366

@Injectable()
export class GetWorkoutSessionsUseCase {
  constructor(
    private readonly completedWorkoutSessionRepository: CompletedWorkoutSessionRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetWorkoutSessionsInput): Promise<CompletedWorkoutSession[]> {
    const userId = this.requestContext.getUserId()
    const timezone = this.requestContext.getTimezone()

    const to = input.to ? toCalendarDay(input.to) : getTodayInTimezone(timezone)
    const from = input.from
      ? toCalendarDay(input.from)
      : addCalendarDays({ day: to, amount: -(DEFAULT_RANGE_IN_DAYS - 1) })

    const rangeInDays = differenceInCalendarDays(to, from, { in: tz("UTC") }) + 1

    if (rangeInDays < 1 || rangeInDays > MAX_RANGE_IN_DAYS) {
      throw new InvalidWorkoutSessionsRangeError(MAX_RANGE_IN_DAYS)
    }

    return this.completedWorkoutSessionRepository.findManyByPeriod({
      userId,
      from: getDayStartInTimezone({ day: from, timezone }),
      to: getDayStartInTimezone({ day: addCalendarDays({ day: to, amount: 1 }), timezone }),
    })
  }
}
