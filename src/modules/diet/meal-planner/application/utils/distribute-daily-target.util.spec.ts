import { distributeDailyTarget } from "./distribute-daily-target.util"

const DAILY_TARGET = {
  calories: 2000,
  proteinsInGrams: 150,
  carbohydratesInGrams: 200,
  fatsInGrams: 60,
  fibersInGrams: 30,
}

describe("distributeDailyTarget", () => {
  it("splits the whole daily target between the meals", () => {
    const meals = distributeDailyTarget(DAILY_TARGET, ["BREAKFAST", "LUNCH", "AFTERNOON_SNACK", "DINNER"])
    const sum = (key: keyof typeof DAILY_TARGET) => meals.reduce((total, meal) => total + meal[key], 0)

    expect(sum("calories")).toBeCloseTo(2000)
    expect(sum("proteinsInGrams")).toBeCloseTo(150)
    expect(sum("carbohydratesInGrams")).toBeCloseTo(200)
  })

  it("gives the main meals more calories than the snacks", () => {
    const [breakfast, lunch, snack] = distributeDailyTarget(DAILY_TARGET, ["BREAKFAST", "LUNCH", "AFTERNOON_SNACK"])

    expect(lunch.calories).toBeGreaterThan(breakfast.calories)
    expect(breakfast.calories).toBeGreaterThan(snack.calories)
  })

  it("spreads the protein more evenly than the calories", () => {
    const [lunch, snack] = distributeDailyTarget(DAILY_TARGET, ["LUNCH", "AFTERNOON_SNACK"])

    expect(snack.proteinsInGrams / lunch.proteinsInGrams).toBeGreaterThan(snack.calories / lunch.calories)
  })

  it("returns nothing without meals", () => {
    expect(distributeDailyTarget(DAILY_TARGET, [])).toEqual([])
  })
})
