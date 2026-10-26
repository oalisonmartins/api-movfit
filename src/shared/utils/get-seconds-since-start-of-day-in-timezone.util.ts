import { TZDate } from "@date-fns/tz"

const SECONDS_PER_HOUR = 3600
const SECONDS_PER_MINUTE = 60

interface GetSecondsSinceStartOfDayInTimezoneInput {
  date: Date
  timezone: string
}

/** Horário de relógio (em segundos desde 00:00) do instante `date` no fuso informado. */
export const getSecondsSinceStartOfDayInTimezone = ({
  date,
  timezone,
}: GetSecondsSinceStartOfDayInTimezoneInput): number => {
  const zonedDate = new TZDate(date, timezone)

  return zonedDate.getHours() * SECONDS_PER_HOUR + zonedDate.getMinutes() * SECONDS_PER_MINUTE + zonedDate.getSeconds()
}
