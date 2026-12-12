import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { DeleteRecipeUseCase } from "../../application/use-cases/delete-recipe.use-case"
import { DeleteRecipeController } from "./delete-recipe.controller"

describe("DeleteRecipeController", () => {
  let module: TestingModule
  let controller: DeleteRecipeController
  let deleteRecipeUseCase: jest.Mocked<Pick<DeleteRecipeUseCase, "execute">>

  beforeEach(async () => {
    deleteRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [DeleteRecipeController],
      providers: [{ provide: DeleteRecipeUseCase, useValue: deleteRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(DeleteRecipeController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the recipe deletion and return no content", async () => {
    deleteRecipeUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle({ recipeId: "recipe-1" })

    expect(deleteRecipeUseCase.execute).toHaveBeenCalledWith({ recipeId: "recipe-1" })
    expect(result).toBeUndefined()
  })
})
