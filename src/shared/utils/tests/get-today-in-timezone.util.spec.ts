import { getTodayInTimezone } from "../get-today-in-timezone.util"

describe("getTodayInTimezone", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("returns the current local day of the user", () => {
    jest.useFakeTimers({ now: new Date("2026-01-17T01:30:00.000Z") })

    expect(getTodayInTimezone("America/Sao_Paulo")).toEqual(new Date("2026-01-16T00:00:00.000Z"))
    expect(getTodayInTimezone("Asia/Tokyo")).toEqual(new Date("2026-01-17T00:00:00.000Z"))
  })
})
