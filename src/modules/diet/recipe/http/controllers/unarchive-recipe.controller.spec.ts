import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { UnarchiveRecipeUseCase } from "../../application/use-cases/unarchive-recipe.use-case"
import { UnarchiveRecipeController } from "./unarchive-recipe.controller"

describe("UnarchiveRecipeController", () => {
  let module: TestingModule
  let controller: UnarchiveRecipeController
  let unarchiveRecipeUseCase: jest.Mocked<Pick<UnarchiveRecipeUseCase, "execute">>

  beforeEach(async () => {
    unarchiveRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [UnarchiveRecipeController],
      providers: [{ provide: UnarchiveRecipeUseCase, useValue: unarchiveRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(UnarchiveRecipeController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the recipe unarchival and return no content", async () => {
    unarchiveRecipeUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle({ recipeId: "recipe-1" })

    expect(unarchiveRecipeUseCase.execute).toHaveBeenCalledWith({ recipeId: "recipe-1" })
    expect(result).toBeUndefined()
  })
})
