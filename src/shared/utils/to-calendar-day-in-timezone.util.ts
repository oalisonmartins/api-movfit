import { tz } from "@date-fns/tz"
import { format } from "date-fns"

// Dias de calendário são persistidos em colunas `@db.Date`, codificados como meia-noite UTC.
const CALENDAR_DAY_FORMAT = "yyyy-MM-dd"

interface ToCalendarDayInTimezoneInput {
  date: Date
  timezone: string
}

/** Dia de calendário local do usuário em que o instante `date` ocorreu. */
export const toCalendarDayInTimezone = ({ date, timezone }: ToCalendarDayInTimezoneInput): Date => {
  const calendarDay = format(date, CALENDAR_DAY_FORMAT, { in: tz(timezone) })

  return new Date(`${calendarDay}T00:00:00.000Z`)
}
