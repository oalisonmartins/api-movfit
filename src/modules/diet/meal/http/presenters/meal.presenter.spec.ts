import type { Meal } from "../../domain/entities/meal.entity"
import { MealPresenter } from "./meal.presenter"

const makeMeal = (): Meal => ({
  id: "meal-1",
  name: "Almoço",
  scheduledTimeInSeconds: 43200,
  createdAt: new Date(),
  updatedAt: new Date(),
  recipes: [],
  nutritionEntries: [],
  foods: [
    {
      foodId: "food-1",
      name: "Arroz",
      amountInGrams: 113.3980925,
      calories: 147.4,
      proteinsInGrams: 3.06,
      carbohydratesInGrams: 31.75,
      fatsInGrams: 0.34,
      fibersInGrams: null,
      totalSugarsInGrams: null,
      addedSugarsInGrams: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
})

describe("MealPresenter", () => {
  it("presents the food amount in grams for metric users", () => {
    expect(MealPresenter.toHttp({ meal: makeMeal(), unitSystem: "METRIC" }).meal.foods[0]).toMatchObject({
      amount: 113.4,
      proteinsInGrams: 3.06,
    })
  })

  it("presents the food amount in ounces for imperial users, keeping the macros in grams", () => {
    expect(MealPresenter.toHttp({ meal: makeMeal(), unitSystem: "IMPERIAL" }).meal.foods[0]).toMatchObject({
      amount: 4,
      proteinsInGrams: 3.06,
    })
  })
})
