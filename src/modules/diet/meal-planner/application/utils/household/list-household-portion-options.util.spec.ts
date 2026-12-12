import {
  BEANS,
  CHICKEN_BREAST,
  EGG,
  LETTUCE,
  makePlannerFood,
  OLIVE_OIL,
  RICE,
} from "../../fixtures/planner-test-foods.fixture-spec"
import { resolvePortionBounds } from "../portions/resolve-portion-bounds.util"
import { listHouseholdPortionOptions } from "./list-household-portion-options.util"

const listOptions = (food: typeof RICE) => listHouseholdPortionOptions(food, resolvePortionBounds(food))

describe("listHouseholdPortionOptions", () => {
  it("serves fillets and eggs only in whole units", () => {
    const quantities = [...listOptions(CHICKEN_BREAST), ...listOptions(EGG)].map(
      option => option.householdMeasure?.quantity,
    )

    expect(quantities.every(quantity => Number.isInteger(quantity))).toBe(true)
  })

  it("accepts half ladles", () => {
    expect(listOptions(BEANS).map(option => option.householdMeasure?.quantity)).toContain(1.5)
  })

  it("never offers a single tablespoon of rice, but does of olive oil", () => {
    const riceTablespoons = listOptions(RICE).filter(option => option.householdMeasure?.unit === "TABLESPOON")
    const oilTablespoons = listOptions(OLIVE_OIL).filter(option => option.householdMeasure?.unit === "TABLESPOON")

    expect(Math.min(...riceTablespoons.map(option => option.householdMeasure?.quantity ?? 0))).toBe(2)
    expect(oilTablespoons.map(option => option.householdMeasure?.quantity)).toContain(1)
  })

  it("offers an alternative measure only in comfortable quantities", () => {
    const beanTablespoons = listOptions(BEANS).filter(option => option.householdMeasure?.unit === "TABLESPOON")

    expect(Math.max(...beanTablespoons.map(option => option.householdMeasure?.quantity ?? 0))).toBeLessThanOrEqual(6)
  })

  it("lets a coarse unit go one step past the group ceiling", () => {
    expect(listOptions(CHICKEN_BREAST).map(option => option.grams)).toContain(300)
    expect(listOptions(CHICKEN_BREAST).map(option => option.grams)).not.toContain(400)
  })

  it("uses round grams for foods without a household measure", () => {
    const grams = listOptions(LETTUCE).map(option => option.grams)

    expect(grams.every(value => value % 5 === 0)).toBe(true)
    expect(listOptions(LETTUCE).every(option => option.householdMeasure === null)).toBe(true)
  })

  it("falls back to the nearest measure when no quantity fits the group range", () => {
    const yogurt = makePlannerFood({
      id: "big-pot",
      category: "FATS_AND_OILS",
      per100g: [700, 0, 0, 78, 0],
      portions: [{ unit: "UNIT", gramsPerUnit: 28 }],
    })

    expect(listOptions(yogurt).length).toBeGreaterThan(0)
  })

  it.each([0, -5, Number.NaN])("ignores a portion with %s grams per unit and still terminates", gramsPerUnit => {
    const food = makePlannerFood({
      id: "broken",
      category: "CEREALS_AND_GRAINS",
      per100g: [128, 2.5, 28.1, 0.2, 1.6],
      portions: [{ unit: "TABLESPOON", gramsPerUnit }],
    })

    const options = listOptions(food)

    expect(options.length).toBeGreaterThan(0)
    expect(options.every(option => option.householdMeasure === null)).toBe(true)
  })
})
