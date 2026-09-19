interface ToCalendarDayInTimezoneInput {
  date: Date
  timezone: string
}

export const toCalendarDayInTimezone = ({ date, timezone }: ToCalendarDayInTimezoneInput): Date => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)

  return new Date(`${parts}T00:00:00.000Z`)
}
