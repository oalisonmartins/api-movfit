import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"

/** Normaliza uma data que já representa um dia de calendário (ex.: `?date=2026-01-16`). */
export const toCalendarDay = (date: Date): Date => toCalendarDayInTimezone({ date, timezone: "UTC" })
