import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateRecipeUseCase } from "../../application/use-cases/create-recipe.use-case"
import type { Recipe } from "../../domain/entities/recipe.entity"
import { CreateRecipeController } from "./create-recipe.controller"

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

describe("CreateRecipeController", () => {
  let module: TestingModule
  let controller: CreateRecipeController
  let createRecipeUseCase: jest.Mocked<Pick<CreateRecipeUseCase, "execute">>

  beforeEach(async () => {
    createRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [CreateRecipeController],
      providers: [{ provide: CreateRecipeUseCase, useValue: createRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(CreateRecipeController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented created recipe", async () => {
    createRecipeUseCase.execute.mockResolvedValueOnce({ recipe, unitSystem: "METRIC" })

    const result = await controller.handle({ name: "Panqueca", ingredientFoods: [{ foodId: "food-1", amount: 100 }] })

    expect(createRecipeUseCase.execute).toHaveBeenCalledWith({
      name: "Panqueca",
      ingredientFoods: [{ foodId: "food-1", amount: 100 }],
    })
    expect(result).toStrictEqual({ unitSystem: "METRIC", recipe: presentedRecipe })
  })
})
