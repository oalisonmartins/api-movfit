import { isPlannedTrainingDay } from "./is-planned-training-day.util"

describe("isPlannedTrainingDay", () => {
  it("checks the week day of the calendar day", () => {
    expect(isPlannedTrainingDay({ date: new Date("2026-11-23T00:00:00.000Z"), availableWeekDays: ["MONDAY"] })).toBe(
      true,
    )
    expect(isPlannedTrainingDay({ date: new Date("2026-11-22T00:00:00.000Z"), availableWeekDays: ["MONDAY"] })).toBe(
      false,
    )
  })
})
