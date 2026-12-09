import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"

export const toCalendarDay = (date: Date): Date => toCalendarDayInTimezone({ date, timezone: "UTC" })
