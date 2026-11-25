import { averageFoodNutrition } from "./average-food-nutrition.util"

const FOOD = {
  caloriesPer100g: 63,
  proteinsPer100g: 0.2,
  carbohydratesPer100g: 16.6,
  fatsPer100g: 0.2,
  fibersPer100g: 2,
  totalSugarsPer100g: null,
  addedSugarsPer100g: null,
}

describe("averageFoodNutrition", () => {
  it("averages each nutrient with one decimal", () => {
    expect(
      averageFoodNutrition([FOOD, { ...FOOD, caloriesPer100g: 56, proteinsPer100g: 0.3, carbohydratesPer100g: 15.2 }]),
    ).toEqual(expect.objectContaining({ caloriesPer100g: 59.5, proteinsPer100g: 0.3, carbohydratesPer100g: 15.9 }))
  })

  it("averages optional nutrients only among the varieties that report them", () => {
    const average = averageFoodNutrition([FOOD, { ...FOOD, fibersPer100g: null, totalSugarsPer100g: 10 }])

    expect(average?.fibersPer100g).toBe(2)
    expect(average?.totalSugarsPer100g).toBe(10)
    expect(average?.addedSugarsPer100g).toBeNull()
  })

  it("returns nothing without varieties", () => {
    expect(averageFoodNutrition([])).toBeNull()
  })
})
