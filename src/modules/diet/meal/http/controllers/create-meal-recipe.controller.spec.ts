import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateMealRecipeUseCase } from "../../application/use-cases/create-meal-recipe.use-case"
import { CreateMealRecipeController } from "./create-meal-recipe.controller"

describe("CreateMealRecipeController", () => {
  let module: TestingModule
  let controller: CreateMealRecipeController
  let createMealRecipeUseCase: jest.Mocked<Pick<CreateMealRecipeUseCase, "execute">>

  beforeEach(async () => {
    createMealRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [CreateMealRecipeController],
      providers: [{ provide: CreateMealRecipeUseCase, useValue: createMealRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(CreateMealRecipeController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the meal recipe creation and return the presented meal recipe", async () => {
    createMealRecipeUseCase.execute.mockResolvedValueOnce({
      mealRecipe: {
        recipeId: "recipe-1",
        name: "Panqueca",
        createdAt: new Date("2026-12-01T00:00:00.000Z"),
        updatedAt: new Date("2026-12-02T00:00:00.000Z"),
      },
    })

    const result = await controller.handle({ mealId: "meal-1" }, { recipeId: "recipe-1" })

    expect(createMealRecipeUseCase.execute).toHaveBeenCalledWith({ mealId: "meal-1", recipeId: "recipe-1" })
    expect(result).toStrictEqual({ mealRecipe: { recipeId: "recipe-1", name: "Panqueca" } })
  })
})
