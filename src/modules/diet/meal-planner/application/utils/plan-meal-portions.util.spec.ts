import { planMealPortions } from "./plan-meal-portions.util"
import { ZERO_NUTRIENTS } from "./planner-nutrient-vector.util"
import { BEANS, CHICKEN_BREAST, LETTUCE, LUNCH_TARGET, OLIVE_OIL, RICE } from "./planner-test-foods.fixture-spec"
import { resolveNutrientWeights } from "./resolve-nutrient-weights.util"

const WEIGHTS = resolveNutrientWeights("GAIN_MUSCLE", "STANDARD")

describe("planMealPortions", () => {
  it("reaches the meal target with household measures", () => {
    const plan = planMealPortions({
      target: LUNCH_TARGET,
      foods: [RICE, BEANS, CHICKEN_BREAST, OLIVE_OIL, LETTUCE].map(food => ({ food, lockedGrams: null })),
      fixedNutrients: ZERO_NUTRIENTS,
      weights: WEIGHTS,
    })

    // Todos os macros perto da meta, não só calorias e proteína (que decidem o status).
    expect(plan.fit.status).not.toBe("OFF_TARGET")
    expect(Math.abs(plan.fit.deviation.calories)).toBeLessThanOrEqual(0.1)
    expect(Math.abs(plan.fit.deviation.proteinsInGrams)).toBeLessThanOrEqual(0.1)
    expect(Math.abs(plan.fit.deviation.carbohydratesInGrams)).toBeLessThanOrEqual(0.1)
    expect(Math.abs(plan.fit.deviation.fatsInGrams)).toBeLessThanOrEqual(0.1)
    expect(plan.hints).toEqual([])
    expect(plan.foods.find(food => food.food.id === "chicken-breast")?.householdMeasure?.unit).toBe("FILLET")
    expect(plan.foods.find(food => food.food.id === "lettuce")?.householdMeasure).toBeNull()
  })

  it("keeps the locked amounts and adjusts the other foods around them", () => {
    const plan = planMealPortions({
      target: LUNCH_TARGET,
      foods: [
        { food: CHICKEN_BREAST, lockedGrams: 200 },
        { food: RICE, lockedGrams: null },
        { food: BEANS, lockedGrams: null },
      ],
      fixedNutrients: ZERO_NUTRIENTS,
      weights: WEIGHTS,
    })

    const [chicken, rice] = plan.foods

    expect(chicken).toEqual(expect.objectContaining({ grams: 200, isLocked: true, householdMeasure: null }))
    expect(rice.isLocked).toBe(false)
    expect(Math.abs(plan.fit.deviation.calories)).toBeLessThanOrEqual(0.15)
  })

  it("explains what is missing when the foods cannot reach the target", () => {
    const plan = planMealPortions({
      target: LUNCH_TARGET,
      foods: [RICE, LETTUCE].map(food => ({ food, lockedGrams: null })),
      fixedNutrients: ZERO_NUTRIENTS,
      weights: WEIGHTS,
    })

    expect(plan.fit.status).toBe("OFF_TARGET")
    expect(plan.hints).toEqual(expect.arrayContaining(["MISSING_PROTEIN_SOURCE", "MISSING_FAT_SOURCE"]))
  })

  it("does not make the other foods chase a missing protein source", () => {
    // Arroz e feijão sem uma carne/ovo: subir o arroz para "caçar" as calorias da proteína estouraria o carboidrato.
    const plan = planMealPortions({
      target: LUNCH_TARGET,
      foods: [RICE, BEANS].map(food => ({ food, lockedGrams: null })),
      fixedNutrients: ZERO_NUTRIENTS,
      weights: WEIGHTS,
    })

    expect(plan.hints).toContain("MISSING_PROTEIN_SOURCE")
    expect(plan.fit.deviation.carbohydratesInGrams).toBeLessThanOrEqual(0.1)
  })

  it("does not cut fiber-rich foods for going over the fiber target", () => {
    const plan = planMealPortions({
      target: LUNCH_TARGET,
      foods: [RICE, BEANS, CHICKEN_BREAST, OLIVE_OIL, LETTUCE].map(food => ({ food, lockedGrams: null })),
      fixedNutrients: ZERO_NUTRIENTS,
      weights: WEIGHTS,
    })

    expect(plan.totals.fibersInGrams).toBeGreaterThan(LUNCH_TARGET.fibersInGrams)
    expect(plan.foods.find(food => food.food.id === "beans")?.grams).toBeGreaterThan(86)
  })

  it("accounts for fixed items such as recipes", () => {
    const plan = planMealPortions({
      target: LUNCH_TARGET,
      foods: [{ food: RICE, lockedGrams: null }],
      fixedNutrients: {
        calories: 900,
        proteinsInGrams: 50,
        carbohydratesInGrams: 60,
        fatsInGrams: 40,
        fibersInGrams: 5,
      },
      weights: WEIGHTS,
    })

    expect(plan.hints).toContain("FIXED_AMOUNTS_EXCEED_TARGET")
    expect(plan.foods[0].grams).toBeLessThan(120)
  })

  it("flags an empty meal", () => {
    expect(
      planMealPortions({ target: LUNCH_TARGET, foods: [], fixedNutrients: ZERO_NUTRIENTS, weights: WEIGHTS }).hints,
    ).toEqual(["EMPTY_MEAL"])
  })
})
