import { resolveExpectedWeeklyWeightChange } from "./resolve-expected-weekly-weight-change.util"

const base = {
  weightInKg: 80,
  pace: null,
  targetWeightInKg: null,
  weeksUntilTargetDate: null,
  isMinor: false,
}

describe("resolveExpectedWeeklyWeightChange", () => {
  it("keeps the weight on maintenance", () => {
    expect(resolveExpectedWeeklyWeightChange({ ...base, goal: "MAINTENANCE" })).toBe(0)
  })

  it("uses the moderate pace by default and the chosen pace otherwise", () => {
    expect(resolveExpectedWeeklyWeightChange({ ...base, goal: "LOSE_FAT" })).toBeCloseTo(-0.6)
    expect(resolveExpectedWeeklyWeightChange({ ...base, goal: "LOSE_FAT", pace: "FAST" })).toBeCloseTo(-0.8)
    expect(resolveExpectedWeeklyWeightChange({ ...base, goal: "GAIN_MUSCLE", pace: "SLOW" })).toBeCloseTo(0.2)
  })

  it("derives the pace from the target weight and date, within the goal limits", () => {
    expect(
      resolveExpectedWeeklyWeightChange({ ...base, goal: "LOSE_FAT", targetWeightInKg: 70, weeksUntilTargetDate: 10 }),
    ).toBeCloseTo(-0.8)
    expect(
      resolveExpectedWeeklyWeightChange({ ...base, goal: "LOSE_FAT", targetWeightInKg: 78, weeksUntilTargetDate: 10 }),
    ).toBeCloseTo(-0.4)
    expect(
      resolveExpectedWeeklyWeightChange({ ...base, goal: "LOSE_FAT", targetWeightInKg: 77, weeksUntilTargetDate: 6 }),
    ).toBeCloseTo(-0.5)
  })

  it("ignores a target weight in the opposite direction of the goal", () => {
    expect(
      resolveExpectedWeeklyWeightChange({
        ...base,
        goal: "GAIN_MUSCLE",
        targetWeightInKg: 75,
        weeksUntilTargetDate: 10,
      }),
    ).toBeCloseTo(0.28)
  })

  it("always uses the slow pace for minors", () => {
    expect(resolveExpectedWeeklyWeightChange({ ...base, goal: "LOSE_FAT", pace: "FAST", isMinor: true })).toBeCloseTo(
      -0.4,
    )
  })
})
