import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetRecipesUseCase } from "../../application/use-cases/get-recipes.use-case"
import type { Recipe } from "../../domain/entities/recipe.entity"
import { GetRecipesDetailsController } from "./get-recipes-details.controller"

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

describe("GetRecipesDetailsController", () => {
  let module: TestingModule
  let controller: GetRecipesDetailsController
  let getRecipesUseCase: jest.Mocked<Pick<GetRecipesUseCase, "execute">>

  beforeEach(async () => {
    getRecipesUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetRecipesDetailsController],
      providers: [{ provide: GetRecipesUseCase, useValue: getRecipesUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(GetRecipesDetailsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented recipes with the pagination", async () => {
    getRecipesUseCase.execute.mockResolvedValueOnce({
      recipes: [recipe],
      pagination: { limit: 20, offset: 0, hasMore: false },
      unitSystem: "METRIC",
    })

    const result = await controller.handle({ limit: 20, offset: 0, isArchived: false })

    expect(getRecipesUseCase.execute).toHaveBeenCalledWith({ limit: 20, offset: 0, isArchived: false })
    expect(result).toStrictEqual({
      unitSystem: "METRIC",
      pagination: { limit: 20, offset: 0, hasMore: false },
      recipes: [presentedRecipe],
    })
  })
})
