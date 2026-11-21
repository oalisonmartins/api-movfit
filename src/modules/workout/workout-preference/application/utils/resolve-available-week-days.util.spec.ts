import { InconsistentAvailableDaysPerWeekError } from "src/modules/workout/application/errors/inconsistent-available-days-per-week.error"
import { InvalidAvailableWeekDaysError } from "src/modules/workout/application/errors/invalid-available-week-days.error"
import { resolveAvailableWeekDays } from "./resolve-available-week-days.util"

describe("resolveAvailableWeekDays", () => {
  it("returns the informed week days in calendar order", () => {
    expect(resolveAvailableWeekDays({ availableWeekDays: ["FRIDAY", "MONDAY", "WEDNESDAY"] })).toEqual([
      "MONDAY",
      "WEDNESDAY",
      "FRIDAY",
    ])
  })

  it("derives the first days from monday when only the count is informed", () => {
    expect(resolveAvailableWeekDays({ availableDaysPerWeek: 3 })).toEqual(["MONDAY", "TUESDAY", "WEDNESDAY"])
  })

  it("throws when the count does not match the informed week days", () => {
    expect(() => resolveAvailableWeekDays({ availableWeekDays: ["MONDAY"], availableDaysPerWeek: 2 })).toThrow(
      InconsistentAvailableDaysPerWeekError,
    )
  })

  it("throws when neither the week days nor the count are informed", () => {
    expect(() => resolveAvailableWeekDays({})).toThrow(InvalidAvailableWeekDaysError)
  })
})
