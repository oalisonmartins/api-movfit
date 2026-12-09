import { tz } from "@date-fns/tz"
import { differenceInCalendarDays } from "date-fns"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { InvalidHydrationRangeError } from "../errors/invalid-hydration-range.error"

const MAX_RANGE_IN_DAYS = 366
const MAX_DAYS_AHEAD = 31

interface AssertHydrationRangeInput {
  from: Date
  to: Date
  today: Date
}

export const assertHydrationRange = ({ from, to, today }: AssertHydrationRangeInput): void => {
  const rangeInDays = differenceInCalendarDays(to, from, { in: tz("UTC") }) + 1
  const lastAllowedDay = addCalendarDays({ day: today, amount: MAX_DAYS_AHEAD })

  if (rangeInDays < 1 || rangeInDays > MAX_RANGE_IN_DAYS || to.getTime() > lastAllowedDay.getTime()) {
    throw new InvalidHydrationRangeError(MAX_RANGE_IN_DAYS, MAX_DAYS_AHEAD)
  }
}
