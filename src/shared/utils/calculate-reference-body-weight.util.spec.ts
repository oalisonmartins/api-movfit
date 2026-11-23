import { calculateReferenceBodyWeight } from "./calculate-reference-body-weight.util"

describe("calculateReferenceBodyWeight", () => {
  it("keeps the real weight up to a body mass index of 30", () => {
    expect(calculateReferenceBodyWeight({ weightInKg: 80, heightInCm: 175 })).toBe(80)
  })

  it("adjusts the weight above a body mass index of 30", () => {
    // Peso com IMC 25 em 1,70 m = 72,25 kg; excedente de 47,75 kg → 72,25 + 19,1
    expect(calculateReferenceBodyWeight({ weightInKg: 120, heightInCm: 170 })).toBeCloseTo(91.35, 2)
  })
})
