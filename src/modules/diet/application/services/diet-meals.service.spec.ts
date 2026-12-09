import { Test } from "@nestjs/testing"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { UploadedImageNotOwnedError } from "src/modules/upload/application/errors/uploaded-image-not-owned.error"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { RecipeRepository } from "../../recipe/domain/repositories/recipe.repository"
import { DuplicatedMealNameError } from "../errors/duplicated-meal-name.error"
import { DietMealsService } from "./diet-meals.service"

const PUBLIC_BASE_URL = "https://images.example.com/"

const makeSut = async () => {
  const module = await Test.createTestingModule({
    providers: [
      DietMealsService,
      {
        provide: FoodRepository,
        useValue: {
          findOne: jest.fn().mockResolvedValue({
            id: "food-1",
            caloriesPer100g: 100,
            proteinsPer100g: 10,
            carbohydratesPer100g: 10,
            fatsPer100g: 1,
            fibersPer100g: null,
            addedSugarsPer100g: null,
            totalSugarsPer100g: null,
          }),
        },
      },
      { provide: RecipeRepository, useValue: { findManyByIds: jest.fn() } },
      {
        provide: ImageStorage,
        useValue: {
          extractKeyFromPublicUrl: (publicUrl: string) =>
            publicUrl.startsWith(PUBLIC_BASE_URL) ? publicUrl.slice(PUBLIC_BASE_URL.length) : null,
        },
      },
    ],
  }).compile()

  return module.get(DietMealsService)
}

const buildWithCover = (sut: DietMealsService, coverImageUrl: string) =>
  sut.build({
    userId: "user-1",
    language: "pt",
    unitSystem: "METRIC",
    meals: [
      {
        name: "Almoço",
        scheduledTimeInSeconds: 43200,
        foods: [],
        recipes: [{ name: "Panqueca", coverImageUrl, ingredientFoods: [{ foodId: "food-1", amount: 100 }] }],
      },
    ],
  })

describe("DietMealsService", () => {
  it("rejects two meals with the same name at different times", async () => {
    const sut = await makeSut()
    const meal = { foods: [{ foodId: "food-1", amount: 100 }] }

    await expect(
      sut.build({
        userId: "user-1",
        language: "pt",
        unitSystem: "METRIC",
        meals: [
          { ...meal, name: "Almoço", scheduledTimeInSeconds: 43200 },
          { ...meal, name: "Almoço", scheduledTimeInSeconds: 50400 },
        ],
      }),
    ).rejects.toThrow(DuplicatedMealNameError)
  })

  it("accepts an inline recipe cover uploaded by the user", async () => {
    const sut = await makeSut()

    await expect(buildWithCover(sut, `${PUBLIC_BASE_URL}users/user-1/recipes/cover.jpg`)).resolves.toHaveLength(1)
  })

  it.each([
    ["another user's image", `${PUBLIC_BASE_URL}users/user-2/recipes/cover.jpg`],
    ["an external url", "https://evil.example.com/cover.jpg"],
  ])("rejects an inline recipe cover that is %s", async (_label, coverImageUrl) => {
    const sut = await makeSut()

    await expect(buildWithCover(sut, coverImageUrl)).rejects.toBeInstanceOf(UploadedImageNotOwnedError)
  })
})
