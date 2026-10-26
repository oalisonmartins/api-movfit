import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"

export const getTodayInTimezone = (timezone: string): Date => toCalendarDayInTimezone({ date: new Date(), timezone })
