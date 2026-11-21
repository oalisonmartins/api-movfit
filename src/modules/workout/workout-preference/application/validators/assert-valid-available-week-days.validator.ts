import { InvalidAvailableWeekDaysError } from "src/modules/workout/application/errors/invalid-available-week-days.error"
import type { WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"

const MIN_AVAILABLE_WEEK_DAYS = 1 as const
const MAX_AVAILABLE_WEEK_DAYS = 7 as const

export const assertValidAvailableWeekDays = (availableWeekDays: WeekDay[]): void => {
  const hasValidLength =
    availableWeekDays.length >= MIN_AVAILABLE_WEEK_DAYS && availableWeekDays.length <= MAX_AVAILABLE_WEEK_DAYS
  const hasOnlyUniqueDays = new Set(availableWeekDays).size === availableWeekDays.length

  if (!hasValidLength || !hasOnlyUniqueDays) {
    throw new InvalidAvailableWeekDaysError()
  }
}
