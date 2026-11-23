import { isPlannedTrainingDay } from "./is-planned-training-day.util"

describe("isPlannedTrainingDay", () => {
  it("checks the week day of the calendar day", () => {
    // 23/11/2026 é uma segunda-feira
    expect(isPlannedTrainingDay({ date: new Date("2026-11-23T00:00:00.000Z"), availableWeekDays: ["MONDAY"] })).toBe(
      true,
    )
    expect(isPlannedTrainingDay({ date: new Date("2026-11-22T00:00:00.000Z"), availableWeekDays: ["MONDAY"] })).toBe(
      false,
    )
  })
})
