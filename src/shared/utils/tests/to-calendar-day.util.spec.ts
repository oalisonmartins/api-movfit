import { toCalendarDay } from "../to-calendar-day.util"

describe("toCalendarDay", () => {
  it("keeps the calendar day of a date-only value", () => {
    expect(toCalendarDay(new Date("2026-01-16"))).toEqual(new Date("2026-01-16T00:00:00.000Z"))
  })

  it("drops the time of a date that already represents a calendar day", () => {
    expect(toCalendarDay(new Date("2026-01-16T23:59:59.999Z"))).toEqual(new Date("2026-01-16T00:00:00.000Z"))
  })
})
