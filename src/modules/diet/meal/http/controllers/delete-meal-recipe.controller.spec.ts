import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { DeleteMealRecipeUseCase } from "../../application/use-cases/delete-meal-recipe.use-case"
import { DeleteMealRecipeController } from "./delete-meal-recipe.controller"

describe("DeleteMealRecipeController", () => {
  let module: TestingModule
  let controller: DeleteMealRecipeController
  let deleteMealRecipeUseCase: jest.Mocked<Pick<DeleteMealRecipeUseCase, "execute">>

  beforeEach(async () => {
    deleteMealRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeleteMealRecipeController],
      providers: [{ provide: DeleteMealRecipeUseCase, useValue: deleteMealRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(DeleteMealRecipeController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the meal recipe removal and return no content", async () => {
    deleteMealRecipeUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle({ mealId: "meal-1", recipeId: "recipe-1" })

    expect(deleteMealRecipeUseCase.execute).toHaveBeenCalledWith({ mealId: "meal-1", recipeId: "recipe-1" })
    expect(result).toBeUndefined()
  })
})
