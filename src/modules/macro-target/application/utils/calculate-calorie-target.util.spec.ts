import { calculateCalorieTarget } from "./calculate-calorie-target.util"

const base = {
  maintenanceInKcal: 2500,
  basalMetabolicRateInKcal: 1700,
  biologicalSex: "MALE" as const,
  isMinor: false,
  reproductiveStatus: "NONE" as const,
  pregnancyTrimester: null,
}

describe("calculateCalorieTarget", () => {
  it("caps the deficit at 25% of the maintenance", () => {
    expect(calculateCalorieTarget({ ...base, expectedWeeklyWeightChangeInKg: -0.6 })).toBe(1875)
  })

  it("applies the pace adjustment inside the limits", () => {
    expect(calculateCalorieTarget({ ...base, expectedWeeklyWeightChangeInKg: 0.2 })).toBe(2720)
  })

  it("never goes below the basal metabolic rate or the minimum by sex", () => {
    expect(
      calculateCalorieTarget({
        ...base,
        maintenanceInKcal: 1500,
        basalMetabolicRateInKcal: 1250,
        biologicalSex: "FEMALE",
        expectedWeeklyWeightChangeInKg: -0.45,
      }),
    ).toBe(1250)
  })

  it("removes the deficit and adds the trimester energy during pregnancy", () => {
    expect(
      calculateCalorieTarget({
        ...base,
        biologicalSex: "FEMALE",
        expectedWeeklyWeightChangeInKg: -0.6,
        reproductiveStatus: "PREGNANT",
        pregnancyTrimester: 2,
      }),
    ).toBe(2840)
  })

  it("adds the lactation energy without deficit", () => {
    expect(
      calculateCalorieTarget({
        ...base,
        biologicalSex: "FEMALE",
        expectedWeeklyWeightChangeInKg: -0.6,
        reproductiveStatus: "LACTATING",
      }),
    ).toBe(2830)
  })

  it("keeps minors close to the maintenance", () => {
    expect(calculateCalorieTarget({ ...base, isMinor: true, expectedWeeklyWeightChangeInKg: -0.4 })).toBe(2250)
  })
})
