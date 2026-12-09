import { tz } from "@date-fns/tz"
import { differenceInCalendarDays } from "date-fns"
import { MAX_DATE_RANGE_IN_DAYS } from "src/shared/constants/pagination.constants"
import { InvalidDateRangeError } from "src/shared/errors/invalid-date-range.error"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"

interface ResolveBoundedDateRangeInput {
  from?: Date
  to?: Date
  today: Date
}

/** Sem `to`, termina hoje; sem `from`, começa 365 dias antes do fim. Rejeita período invertido ou acima de 366 dias. */
export const resolveBoundedDateRange = (input: ResolveBoundedDateRangeInput) => {
  const to = input.to ? toCalendarDay(input.to) : input.today
  const from = input.from ? toCalendarDay(input.from) : addCalendarDays({ day: to, amount: 1 - MAX_DATE_RANGE_IN_DAYS })
  const rangeInDays = differenceInCalendarDays(to, from, { in: tz("UTC") }) + 1

  if (rangeInDays < 1 || rangeInDays > MAX_DATE_RANGE_IN_DAYS) {
    throw new InvalidDateRangeError(MAX_DATE_RANGE_IN_DAYS)
  }

  return { from, to }
}
