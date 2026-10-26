import { InconsistentAvailableDaysPerWeekError } from "src/modules/workout/application/errors/inconsistent-available-days-per-week.error"

const MIN_DAYS_PER_WEEK = 0 as const
const MAX_DAYS_PER_WEEK = 7 as const

export const assertValidAvailableDaysPerWeek = (availableDaysPerWeek: number): void => {
  if (availableDaysPerWeek < MIN_DAYS_PER_WEEK || availableDaysPerWeek > MAX_DAYS_PER_WEEK) {
    throw new InconsistentAvailableDaysPerWeekError()
  }
}
