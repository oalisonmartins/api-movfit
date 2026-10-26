import { getSecondsSinceStartOfDayInTimezone } from "../get-seconds-since-start-of-day-in-timezone.util"

describe("getSecondsSinceStartOfDayInTimezone", () => {
  it("returns the local wall-clock time in seconds", () => {
    const date = new Date("2026-01-17T01:30:15.000Z") // 16/01 22:30:15 em São Paulo

    expect(getSecondsSinceStartOfDayInTimezone({ date, timezone: "America/Sao_Paulo" })).toBe(22 * 3600 + 30 * 60 + 15)
    expect(getSecondsSinceStartOfDayInTimezone({ date, timezone: "Asia/Tokyo" })).toBe(10 * 3600 + 30 * 60 + 15)
  })
})
