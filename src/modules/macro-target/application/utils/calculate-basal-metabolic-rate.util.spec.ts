import { calculateBasalMetabolicRate } from "./calculate-basal-metabolic-rate.util"

describe("calculateBasalMetabolicRate", () => {
  it("uses Mifflin-St Jeor for adults without body fat percentage", () => {
    expect(
      calculateBasalMetabolicRate({
        age: 30,
        biologicalSex: "MALE",
        weightInKg: 80,
        heightInCm: 180,
        bodyFatPercentage: null,
      }),
    ).toBe(1780)
    expect(
      calculateBasalMetabolicRate({
        age: 30,
        biologicalSex: "FEMALE",
        weightInKg: 60,
        heightInCm: 165,
        bodyFatPercentage: null,
      }),
    ).toBe(1320.25)
  })

  it("uses Katch-McArdle when the body fat percentage is known", () => {
    expect(
      calculateBasalMetabolicRate({
        age: 30,
        biologicalSex: "MALE",
        weightInKg: 80,
        heightInCm: 180,
        bodyFatPercentage: 20,
      }),
    ).toBeCloseTo(1752.4, 1)
  })

  it("uses Schofield for minors, ignoring the body fat percentage", () => {
    expect(
      calculateBasalMetabolicRate({
        age: 16,
        biologicalSex: "MALE",
        weightInKg: 60,
        heightInCm: 175,
        bodyFatPercentage: 15,
      }),
    ).toBeCloseTo(1719.36, 2)
  })
})
