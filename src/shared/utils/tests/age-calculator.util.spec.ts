import { ageCalculator } from "../age-calculator.util"

describe("ageCalculator", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("only counts the new year of age from the birthday on", () => {
    const birthDate = new Date("1995-05-10T00:00:00.000Z")

    jest.useFakeTimers({ now: new Date("2026-05-09T12:00:00.000Z") })
    expect(ageCalculator({ birthDate })).toBe(30)

    jest.setSystemTime(new Date("2026-05-10T12:00:00.000Z"))
    expect(ageCalculator({ birthDate })).toBe(31)
  })
})
