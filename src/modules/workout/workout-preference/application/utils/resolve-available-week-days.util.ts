import { InconsistentAvailableDaysPerWeekError } from "src/modules/workout/application/errors/inconsistent-available-days-per-week.error"
import { InvalidAvailableWeekDaysError } from "src/modules/workout/application/errors/invalid-available-week-days.error"
import { WEEK_DAYS, type WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import { assertValidAvailableDaysPerWeek } from "../validators/assert-valid-available-days-per-week.validator"
import { assertValidAvailableWeekDays } from "../validators/assert-valid-available-week-days.validator"
import { sortWeekDays } from "./sort-week-days.util"

interface ResolveAvailableWeekDaysInput {
  availableWeekDays?: WeekDay[]
  availableDaysPerWeek?: number
}

export const resolveAvailableWeekDays = ({
  availableWeekDays,
  availableDaysPerWeek,
}: ResolveAvailableWeekDaysInput): WeekDay[] => {
  if (availableWeekDays !== undefined) {
    assertValidAvailableWeekDays(availableWeekDays)

    if (availableDaysPerWeek !== undefined && availableDaysPerWeek !== availableWeekDays.length) {
      throw new InconsistentAvailableDaysPerWeekError()
    }

    return sortWeekDays(availableWeekDays)
  }

  if (availableDaysPerWeek === undefined) {
    throw new InvalidAvailableWeekDaysError()
  }

  assertValidAvailableDaysPerWeek(availableDaysPerWeek)

  return WEEK_DAYS.slice(0, availableDaysPerWeek)
}
