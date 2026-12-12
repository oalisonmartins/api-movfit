import type { Recipe } from "../../domain/entities/recipe.entity"
import { RecipePresenter } from "./recipe.presenter"

const makeRecipe = (): Recipe => ({
  id: "recipe-1",
  userId: "user-1",
  name: "Panqueca",
  description: null,
  coverImageUrl: null,
  category: null,
  archivedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ingredientFoods: [
    {
      foodId: "food-1",
      name: "Aveia",
      amountInGrams: 113.3980925,
      calories: 440.6,
      proteinsInGrams: 15.2,
      carbohydratesInGrams: 75.1,
      fatsInGrams: 7.8,
      fibersInGrams: 10.4,
      totalSugarsInGrams: null,
      addedSugarsInGrams: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
})

describe("RecipePresenter", () => {
  it("presents the ingredient food name with its amount in grams for metric users", () => {
    expect(
      RecipePresenter.toHttp({ recipe: makeRecipe(), unitSystem: "METRIC" }).recipe.ingredientFoods[0],
    ).toMatchObject({
      foodId: "food-1",
      name: "Aveia",
      amount: 113.4,
      proteinsInGrams: 15.2,
    })
  })

  it("presents the ingredient food amount in ounces for imperial users, keeping the macros in grams", () => {
    expect(
      RecipePresenter.toHttp({ recipe: makeRecipe(), unitSystem: "IMPERIAL" }).recipe.ingredientFoods[0],
    ).toMatchObject({
      name: "Aveia",
      amount: 4,
      proteinsInGrams: 15.2,
    })
  })
})
