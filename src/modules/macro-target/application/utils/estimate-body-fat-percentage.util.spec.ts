import { estimateBodyFatPercentage } from "./estimate-body-fat-percentage.util"

describe("estimateBodyFatPercentage", () => {
  it("estimates men from waist and neck", () => {
    expect(
      estimateBodyFatPercentage({
        biologicalSex: "MALE",
        heightInCm: 178,
        neckInCm: 38,
        waistInCm: 85,
        hipsInCm: null,
      }),
    ).toBeCloseTo(16.4, 0)
  })

  it("estimates women from waist, hips and neck", () => {
    expect(
      estimateBodyFatPercentage({
        biologicalSex: "FEMALE",
        heightInCm: 165,
        neckInCm: 33,
        waistInCm: 72,
        hipsInCm: 98,
      }),
    ).toBeCloseTo(26.9, 0)
  })

  it("returns null when a required measurement is missing", () => {
    expect(
      estimateBodyFatPercentage({
        biologicalSex: "FEMALE",
        heightInCm: 165,
        neckInCm: 33,
        waistInCm: 72,
        hipsInCm: null,
      }),
    ).toBeNull()
    expect(
      estimateBodyFatPercentage({
        biologicalSex: "MALE",
        heightInCm: 178,
        neckInCm: null,
        waistInCm: 85,
        hipsInCm: null,
      }),
    ).toBeNull()
  })

  it("returns null for implausible measurements", () => {
    expect(
      estimateBodyFatPercentage({
        biologicalSex: "MALE",
        heightInCm: 178,
        neckInCm: 40,
        waistInCm: 41,
        hipsInCm: null,
      }),
    ).toBeNull()
  })
})
