import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { ArchiveRecipeUseCase } from "../../application/use-cases/archive-recipe.use-case"
import { ArchiveRecipeController } from "./archive-recipe.controller"

describe("ArchiveRecipeController", () => {
  let module: TestingModule
  let controller: ArchiveRecipeController
  let archiveRecipeUseCase: jest.Mocked<Pick<ArchiveRecipeUseCase, "execute">>

  beforeEach(async () => {
    archiveRecipeUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [ArchiveRecipeController],
      providers: [{ provide: ArchiveRecipeUseCase, useValue: archiveRecipeUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(ArchiveRecipeController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the recipe archival and return no content", async () => {
    archiveRecipeUseCase.execute.mockResolvedValueOnce()

    const result = await controller.handle({ recipeId: "recipe-1" })

    expect(archiveRecipeUseCase.execute).toHaveBeenCalledWith({ recipeId: "recipe-1" })
    expect(result).toBeUndefined()
  })
})
