import { LUNCH_TARGET } from "../../fixtures/planner-test-foods.fixture-spec"
import { evaluateDayStatus } from "./evaluate-day-status.util"
import { evaluateMealStatus } from "./evaluate-meal-status.util"

const ZERO = { calories: 0, proteinsInGrams: 0, carbohydratesInGrams: 0, fatsInGrams: 0, fibersInGrams: 0 }

const evaluate = (deviation: Partial<typeof ZERO>, hints: Parameters<typeof evaluateMealStatus>[0]["hints"] = []) =>
  evaluateMealStatus({
    target: LUNCH_TARGET,
    totals: { ...LUNCH_TARGET, calories: LUNCH_TARGET.calories * (1 + (deviation.calories ?? 0)) },
    fit: { status: "OFF_TARGET", deviation: { ...ZERO, ...deviation } },
    hints,
  })

describe("evaluateMealStatus", () => {
  it("has nothing to point out when the meal is on target", () => {
    const status = evaluateMealStatus({
      target: LUNCH_TARGET,
      totals: LUNCH_TARGET,
      fit: { status: "ON_TARGET", deviation: ZERO },
      hints: [],
    })

    expect(status).toEqual(expect.objectContaining({ isOnTarget: true, issue: null, guidance: null }))
    expect(status.calories.status).toBe("ON_TARGET")
    expect(status.macros.proteinsInGrams.progress).toBe(1)
  })

  it("points to the missing source before any macro", () => {
    const status = evaluate({ calories: -0.3, proteinsInGrams: -0.6, fatsInGrams: -0.8 }, ["MISSING_PROTEIN_SOURCE"])

    expect(status.issue).toBe("MISSING_PROTEIN_SOURCE")
    expect(status.guidance).toBe("MISSING_PROTEIN_SOURCE")
    expect(status.calories).toEqual(expect.objectContaining({ status: "MISSING" }))
    expect(status.calories.remaining).toBeCloseTo(237, 0)
  })

  it("names the macro furthest from the target", () => {
    expect(evaluate({ carbohydratesInGrams: 0.3, fatsInGrams: -0.15 }).issue).toBe("EXCEEDED_CARBOHYDRATES")
    expect(evaluate({ fatsInGrams: -0.4 }).issue).toBe("MISSING_FATS")
    expect(evaluate({ fatsInGrams: -0.05 }).issue).toBeNull()
  })

  it("asks to remove food when the meal passed the calories", () => {
    expect(evaluate({ calories: 0.2 }).guidance).toBe("EXCEEDED_TARGET")
    expect(evaluate({ calories: 0.2 }, ["FIXED_AMOUNTS_EXCEED_TARGET"]).guidance).toBe("FIXED_AMOUNTS_EXCEED_TARGET")
  })

  it("counts the meal as on target when calories and macros are within tolerance", () => {
    expect(evaluate({ calories: 0.05, proteinsInGrams: 0.08 }).isOnTarget).toBe(true)
    expect(evaluate({ calories: 0.05 }).guidance).toBe("MISSING_FOODS")
  })
})

describe("evaluateDayStatus", () => {
  it("tolerates 10% of the calories and reports the grams of each macro", () => {
    const status = evaluateDayStatus({
      dailyTarget: { ...LUNCH_TARGET, calories: 2000 },
      totals: { ...LUNCH_TARGET, calories: 1850, proteinsInGrams: 43, fatsInGrams: 20 },
    })

    expect(status.calories.status).toBe("ON_TARGET")
    expect(status.macros.proteinsInGrams).toEqual(expect.objectContaining({ remaining: 9, status: "MISSING" }))
    expect(status.macros.carbohydratesInGrams.status).toBe("ON_TARGET")
    expect(status.macros.fatsInGrams.status).toBe("EXCEEDED")
  })

  it("reports missing calories above the tolerance", () => {
    const status = evaluateDayStatus({
      dailyTarget: { ...LUNCH_TARGET, calories: 3042 },
      totals: { ...LUNCH_TARGET, calories: 2558 },
    })

    expect(status.calories).toEqual(expect.objectContaining({ status: "MISSING", remaining: 484 }))
  })
})
