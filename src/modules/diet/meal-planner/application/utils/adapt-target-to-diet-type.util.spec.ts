import { adaptTargetToDietType } from "./adapt-target-to-diet-type.util"

const TARGET = { calories: 2000, proteinsInGrams: 150, carbohydratesInGrams: 200, fatsInGrams: 60, fibersInGrams: 30 }

describe("adaptTargetToDietType", () => {
  it("caps carbohydrates on keto and moves the calories to fat", () => {
    const adapted = adaptTargetToDietType(TARGET, "KETO")

    expect(adapted.carbohydratesInGrams).toBeCloseTo(40)
    expect(adapted.fatsInGrams).toBeCloseTo(60 + (160 * 4) / 9)
    expect(adapted.calories).toBe(2000)
    expect(adapted.proteinsInGrams).toBe(150)
  })

  it("caps carbohydrates less aggressively on low carb", () => {
    expect(adaptTargetToDietType(TARGET, "LOW_CARB").carbohydratesInGrams).toBeCloseTo(100)
  })

  it("keeps the target for the other diet types", () => {
    expect(adaptTargetToDietType(TARGET, "VEGAN")).toBe(TARGET)
  })
})
