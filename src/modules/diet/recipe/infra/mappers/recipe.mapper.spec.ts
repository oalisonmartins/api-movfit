import { RawPrismaRecipe, RecipeMapper } from "./recipe.mapper"

const makeRawRecipe = (foodName: RawPrismaRecipe["ingredientFoods"][number]["food"]["name"]): RawPrismaRecipe => ({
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
      recipeId: "recipe-1",
      foodId: "food-1",
      amountInGrams: 100,
      calories: 389,
      proteinsInGrams: 13.5,
      carbohydratesInGrams: 66.3,
      fatsInGrams: 6.9,
      fibersInGrams: 10.6,
      totalSugarsInGrams: null,
      addedSugarsInGrams: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      food: { name: foodName },
    },
  ],
})

describe("RecipeMapper", () => {
  it("resolves the ingredient food name in the requested language", () => {
    const recipe = RecipeMapper.toDomain(makeRawRecipe({ pt: "Aveia", en: "Oats" }), "en")

    expect(recipe.ingredientFoods[0].name).toBe("Oats")
  })

  it("uses the first synonym when the localized name is a list", () => {
    const recipe = RecipeMapper.toDomain(makeRawRecipe({ pt: ["Aveia", "Aveia em flocos"] }), "pt")

    expect(recipe.ingredientFoods[0].name).toBe("Aveia")
  })

  it("falls back to an empty name when the language is missing", () => {
    const recipe = RecipeMapper.toDomain(makeRawRecipe({ pt: "Aveia" }), "es")

    expect(recipe.ingredientFoods[0].name).toBe("")
  })
})
