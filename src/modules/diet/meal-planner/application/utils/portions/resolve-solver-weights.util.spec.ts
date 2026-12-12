import { ZERO_NUTRIENTS } from "../../constants/planner-nutrients.constant"
import {
  BEANS,
  CHICKEN_BREAST,
  LETTUCE,
  LUNCH_TARGET,
  OLIVE_OIL,
  RICE,
} from "../../fixtures/planner-test-foods.fixture-spec"
import { resolveSolverWeights } from "./resolve-solver-weights.util"

const WEIGHTS = [3, 3, 1, 1, 0.3]

describe("resolveSolverWeights", () => {
  it("keeps the weights when the meal has protein and carbohydrate sources", () => {
    expect(
      resolveSolverWeights({
        foods: [RICE, BEANS, CHICKEN_BREAST],
        target: LUNCH_TARGET,
        fixedNutrients: ZERO_NUTRIENTS,
        weights: WEIGHTS,
      }),
    ).toEqual(WEIGHTS)
  })

  it("drops calories and protein when there is no protein source, moving the calorie weight to carbohydrate", () => {
    expect(
      resolveSolverWeights({
        foods: [RICE, BEANS],
        target: LUNCH_TARGET,
        fixedNutrients: ZERO_NUTRIENTS,
        weights: WEIGHTS,
      }),
    ).toEqual([0, 0, 4, 1, 0.3])
  })

  it("drops calories and carbohydrate when there is no carbohydrate source", () => {
    expect(
      resolveSolverWeights({
        foods: [CHICKEN_BREAST, OLIVE_OIL, LETTUCE],
        target: LUNCH_TARGET,
        fixedNutrients: ZERO_NUTRIENTS,
        weights: WEIGHTS,
      }),
    ).toEqual([0, 6, 0, 1, 0.3])
  })

  it("treats a recipe that covers half of the protein target as a source", () => {
    expect(
      resolveSolverWeights({
        foods: [RICE],
        target: LUNCH_TARGET,
        fixedNutrients: { ...ZERO_NUTRIENTS, calories: 300, proteinsInGrams: LUNCH_TARGET.proteinsInGrams / 2 },
        weights: WEIGHTS,
      }),
    ).toEqual(WEIGHTS)
  })

  it("ignores a missing source when the target for that macro is small", () => {
    expect(
      resolveSolverWeights({
        foods: [RICE],
        target: { ...LUNCH_TARGET, proteinsInGrams: 5 },
        fixedNutrients: ZERO_NUTRIENTS,
        weights: WEIGHTS,
      }),
    ).toEqual(WEIGHTS)
  })
})
