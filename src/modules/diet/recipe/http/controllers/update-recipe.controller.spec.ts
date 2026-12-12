import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { UpdateRecipeUseCase } from "../../application/use-cases/update-recipe.use-case"
import type { Recipe } from "../../domain/entities/recipe.entity"
import { UpdateRecipeController } from "./update-recipe.controller"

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

describe("UpdateRecipeController", () => {
  let module: TestingModule
  let controller: UpdateRecipeController
  let updateRecipeUseCase: jest.Mocked<Pick<UpdateRecipeUseCase, "execute">>

  beforeEach(async () => {
    updateRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [UpdateRecipeController],
      providers: [{ provide: UpdateRecipeUseCase, useValue: updateRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(UpdateRecipeController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should merge the recipe id with the body and return the presented recipe", async () => {
    updateRecipeUseCase.execute.mockResolvedValueOnce({ recipe, unitSystem: "METRIC" })

    const result = await controller.handle({ recipeId: "recipe-1" }, { name: "Panqueca" })

    expect(updateRecipeUseCase.execute).toHaveBeenCalledWith({ recipeId: "recipe-1", name: "Panqueca" })
    expect(result).toStrictEqual({ unitSystem: "METRIC", recipe: presentedRecipe })
  })
})
