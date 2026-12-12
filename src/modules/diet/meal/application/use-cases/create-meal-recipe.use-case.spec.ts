import { Test } from "@nestjs/testing"
import { RecipeIngredientFoodsService } from "src/modules/diet/recipe/application/services/recipe-ingredient-foods.service"
import { RecipeRepository } from "src/modules/diet/recipe/domain/repositories/recipe.repository"
import { UploadedImageNotOwnedError } from "src/modules/upload/application/errors/uploaded-image-not-owned.error"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MealRepository } from "../../domain/repositories/meal.repository"
import { CreateMealRecipeUseCase } from "./create-meal-recipe.use-case"

const PUBLIC_BASE_URL = "https://images.example.com/"

const makeSut = async () => {
  const mealRepository = {
    findDetailedById: jest.fn().mockResolvedValue({ id: "meal-1", recipes: [] }),
    createRecipe: jest.fn().mockResolvedValue({ id: "meal-recipe-1" }),
  }

  const module = await Test.createTestingModule({
    providers: [
      CreateMealRecipeUseCase,
      { provide: MealRepository, useValue: mealRepository },
      { provide: RecipeRepository, useValue: {} },
      { provide: RecipeIngredientFoodsService, useValue: { build: jest.fn().mockResolvedValue([]) } },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => "user-1", getLanguage: () => "pt", getUnitSystem: () => "METRIC" },
      },
      {
        provide: ImageStorage,
        useValue: {
          extractKeyFromPublicUrl: (publicUrl: string) =>
            publicUrl.startsWith(PUBLIC_BASE_URL) ? publicUrl.slice(PUBLIC_BASE_URL.length) : null,
        },
      },
    ],
  }).compile()

  return { sut: module.get(CreateMealRecipeUseCase), mealRepository }
}

const input = (coverImageUrl: string) => ({
  mealId: "meal-1",
  name: "Panqueca",
  coverImageUrl,
  ingredientFoods: [{ foodId: "food-1", amount: 100 }],
})

describe("CreateMealRecipeUseCase", () => {
  it("accepts a cover image uploaded by the user", async () => {
    const { sut, mealRepository } = await makeSut()

    const result = await sut.execute(input(`${PUBLIC_BASE_URL}users/user-1/recipes/cover.jpg`))

    expect(mealRepository.createRecipe).toHaveBeenCalled()
    expect(result).toStrictEqual({ mealRecipe: { id: "meal-recipe-1" } })
  })

  it.each([
    ["another user's image", `${PUBLIC_BASE_URL}users/user-2/recipes/cover.jpg`],
    ["an external url", "https://evil.example.com/cover.jpg"],
  ])("rejects a cover image that is %s", async (_label, coverImageUrl) => {
    const { sut, mealRepository } = await makeSut()

    await expect(sut.execute(input(coverImageUrl))).rejects.toBeInstanceOf(UploadedImageNotOwnedError)
    expect(mealRepository.createRecipe).not.toHaveBeenCalled()
  })
})
