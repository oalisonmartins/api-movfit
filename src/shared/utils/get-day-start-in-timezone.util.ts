import { TZDate, tz } from "@date-fns/tz"
import { getDate, getMonth, getYear } from "date-fns"

interface GetDayStartInTimezoneInput {
  day: Date
  timezone: string
}

/** Instante em que o dia de calendário `day` começa no fuso informado. */
export const getDayStartInTimezone = ({ day, timezone }: GetDayStartInTimezoneInput): Date => {
  const utc = { in: tz("UTC") }
  const dayStart = new TZDate(getYear(day, utc), getMonth(day, utc), getDate(day, utc), timezone)

  return new Date(dayStart.getTime())
}
