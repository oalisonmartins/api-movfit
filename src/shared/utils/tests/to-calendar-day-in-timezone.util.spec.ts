import { toCalendarDayInTimezone } from "../to-calendar-day-in-timezone.util"

describe("toCalendarDayInTimezone", () => {
  it("keeps the local day of São Paulo late at night, when UTC already turned the day", () => {
    const date = new Date("2026-01-17T01:30:00.000Z") // 16/01 22:30 em São Paulo

    expect(toCalendarDayInTimezone({ date, timezone: "America/Sao_Paulo" })).toEqual(
      new Date("2026-01-16T00:00:00.000Z"),
    )
  })

  it("moves to the next local day in Tokyo while UTC is still on the previous day", () => {
    const date = new Date("2026-01-16T16:00:00.000Z") // 17/01 01:00 em Tóquio

    expect(toCalendarDayInTimezone({ date, timezone: "Asia/Tokyo" })).toEqual(new Date("2026-01-17T00:00:00.000Z"))
  })
})
