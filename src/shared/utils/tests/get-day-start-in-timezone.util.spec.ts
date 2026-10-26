import { getDayStartInTimezone } from "../get-day-start-in-timezone.util"

describe("getDayStartInTimezone", () => {
  const day = new Date("2026-01-16T00:00:00.000Z")

  it("returns the instant the day starts in São Paulo", () => {
    expect(getDayStartInTimezone({ day, timezone: "America/Sao_Paulo" })).toEqual(new Date("2026-01-16T03:00:00.000Z"))
  })

  it("returns the instant the day starts in Tokyo", () => {
    expect(getDayStartInTimezone({ day, timezone: "Asia/Tokyo" })).toEqual(new Date("2026-01-15T15:00:00.000Z"))
  })
})
