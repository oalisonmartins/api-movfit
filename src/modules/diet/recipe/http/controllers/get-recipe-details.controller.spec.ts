import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetRecipeUseCase } from "../../application/use-cases/get-recipe.use-case"
import type { Recipe } from "../../domain/entities/recipe.entity"
import { GetRecipeDetailsController } from "./get-recipe-details.controller"

const createdAt = new Date("2026-12-01T00:00:00.000Z")

const recipe: Recipe = {
  id: "recipe-1",
  userId: "user-1",
  name: "Panqueca",
  description: null,
  coverImageUrl: null,
  category: null,
  archivedAt: null,
  createdAt,
  updatedAt: createdAt,
  ingredientFoods: [
    {
      foodId: "food-1",
      name: "Aveia",
      amountInGrams: 100,
      calories: 389,
      proteinsInGrams: 16.9,
      carbohydratesInGrams: 66.3,
      fatsInGrams: 6.9,
      fibersInGrams: 10.6,
      totalSugarsInGrams: null,
      addedSugarsInGrams: null,
      createdAt,
      updatedAt: createdAt,
    },
  ],
}

const presentedRecipe = {
  id: "recipe-1",
  name: "Panqueca",
  description: null,
  coverImageUrl: null,
  category: null,
  archivedAt: null,
  createdAt,
  ingredientFoods: [
    {
      foodId: "food-1",
      name: "Aveia",
      amount: 100,
      calories: 389,
      proteinsInGrams: 16.9,
      carbohydratesInGrams: 66.3,
      fatsInGrams: 6.9,
      fibersInGrams: 10.6,
      addedSugarsInGrams: null,
      totalSugarsInGrams: null,
    },
  ],
}

describe("GetRecipeDetailsController", () => {
  let module: TestingModule
  let controller: GetRecipeDetailsController
  let getRecipeUseCase: jest.Mocked<Pick<GetRecipeUseCase, "execute">>

  beforeEach(async () => {
    getRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetRecipeDetailsController],
      providers: [{ provide: GetRecipeUseCase, useValue: getRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(GetRecipeDetailsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented recipe", async () => {
    getRecipeUseCase.execute.mockResolvedValueOnce({ recipe, unitSystem: "METRIC" })

    const result = await controller.handle({ recipeId: "recipe-1" })

    expect(getRecipeUseCase.execute).toHaveBeenCalledWith({ recipeId: "recipe-1" })
    expect(result).toStrictEqual({ unitSystem: "METRIC", recipe: presentedRecipe })
  })
})
