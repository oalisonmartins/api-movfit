import { distributeMacros } from "./distribute-macros.util"

const base = { referenceWeightInKg: 70, isMinor: false, hasDiabetes: false, hasKidneyDisease: false }

describe("distributeMacros", () => {
  it("sets protein per kg, fat by share and carbohydrates with the rest", () => {
    expect(distributeMacros({ ...base, calories: 2000, goal: "LOSE_FAT" })).toEqual({
      proteinsInGrams: 140,
      fatsInGrams: 56,
      carbohydratesInGrams: 235,
      fibersInGrams: 28,
      addedSugarsInGrams: 50,
      totalSugarsInGrams: 90,
    })
  })

  it("limits protein with kidney disease", () => {
    expect(
      distributeMacros({ ...base, calories: 2000, goal: "LOSE_FAT", hasKidneyDisease: true }).proteinsInGrams,
    ).toBe(56)
  })

  it("uses the minor protein target", () => {
    expect(distributeMacros({ ...base, calories: 2000, goal: "GAIN_MUSCLE", isMinor: true }).proteinsInGrams).toBe(98)
  })

  it("caps carbohydrates at 45% of the calories with diabetes", () => {
    const macros = distributeMacros({ ...base, calories: 2000, goal: "MAINTENANCE", hasDiabetes: true })

    expect(macros.carbohydratesInGrams).toBe(225)
    expect(macros.fatsInGrams).toBe(72)
  })

  it("keeps carbohydrates non-negative on very low calories", () => {
    const macros = distributeMacros({ ...base, referenceWeightInKg: 100, calories: 1200, goal: "LOSE_FAT" })

    expect(macros).toMatchObject({ proteinsInGrams: 165, fatsInGrams: 60, carbohydratesInGrams: 0 })
  })
})
