import { InvalidAvailableWeekDaysError } from "src/modules/workout/application/errors/invalid-available-week-days.error"
import { assertValidAvailableWeekDays } from "./assert-valid-available-week-days.validator"

describe("assertValidAvailableWeekDays", () => {
  it("accepts unique week days", () => {
    expect(() => assertValidAvailableWeekDays(["MONDAY", "WEDNESDAY", "FRIDAY"])).not.toThrow()
  })

  it("rejects an empty list", () => {
    expect(() => assertValidAvailableWeekDays([])).toThrow(InvalidAvailableWeekDaysError)
  })

  it("rejects repeated week days", () => {
    expect(() => assertValidAvailableWeekDays(["MONDAY", "MONDAY"])).toThrow(InvalidAvailableWeekDaysError)
  })
})
