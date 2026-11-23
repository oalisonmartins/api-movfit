import {
  BEANS,
  CHICKEN_BREAST,
  EGG,
  LETTUCE,
  makePlannerFood,
  OLIVE_OIL,
  RICE,
} from "./planner-test-foods.fixture-spec"
import { roundToHouseholdPortion } from "./round-to-household-portion.util"

describe("roundToHouseholdPortion", () => {
  it("rounds to the default measure of the food", () => {
    expect(roundToHouseholdPortion(140, CHICKEN_BREAST)).toEqual({
      grams: 150,
      householdMeasure: { unit: "FILLET", quantity: 1.5, gramsPerUnit: 100 },
    })
    expect(roundToHouseholdPortion(90, BEANS)).toEqual({
      grams: 86,
      householdMeasure: { unit: "LADLE", quantity: 1, gramsPerUnit: 86 },
    })
  })

  it("uses whole units for eggs", () => {
    expect(roundToHouseholdPortion(120, EGG).householdMeasure).toEqual({ unit: "UNIT", quantity: 2, gramsPerUnit: 50 })
  })

  it("prefers a measure with fewer units when it is as precise", () => {
    expect(roundToHouseholdPortion(250, RICE).householdMeasure).toEqual({
      unit: "SERVING_SPOON",
      quantity: 5.5,
      gramsPerUnit: 45,
    })
  })

  it("switches to a smaller measure when the default one is too coarse", () => {
    expect(roundToHouseholdPortion(4, OLIVE_OIL).householdMeasure).toEqual({
      unit: "TEASPOON",
      quantity: 1,
      gramsPerUnit: 4,
    })
  })

  it("rounds grams when the food has no household measure", () => {
    expect(roundToHouseholdPortion(73, LETTUCE)).toEqual({ grams: 70, householdMeasure: null })
    expect(roundToHouseholdPortion(32, LETTUCE)).toEqual({ grams: 30, householdMeasure: null })
  })

  it("falls back to grams when the only measure is far from the amount", () => {
    const yogurt = makePlannerFood({
      id: "yogurt",
      category: "DAIRY",
      per100g: [51, 4.1, 1.9, 3, 0],
      portions: [{ unit: "UNIT", gramsPerUnit: 170 }],
    })

    expect(roundToHouseholdPortion(30, yogurt)).toEqual({ grams: 30, householdMeasure: null })
  })
})
