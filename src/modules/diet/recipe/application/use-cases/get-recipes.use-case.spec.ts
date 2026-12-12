import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { GetRecipesUseCase } from "./get-recipes.use-case"

const makeSut = async () => {
  const recipeRepository = { findMany: jest.fn().mockResolvedValue([]) }

  const module = await Test.createTestingModule({
    providers: [
      GetRecipesUseCase,
      { provide: RecipeRepository, useValue: recipeRepository },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => "user-1", getLanguage: () => "pt", getUnitSystem: () => "METRIC" },
      },
    ],
  }).compile()

  return { sut: module.get(GetRecipesUseCase), recipeRepository }
}

describe("GetRecipesUseCase pagination", () => {
  it("asks the repository for the default page (20 items) plus one to detect a next page", async () => {
    const { sut, recipeRepository } = await makeSut()

    await sut.execute({})

    expect(recipeRepository.findMany).toHaveBeenCalledWith({
      language: "pt",
      userId: "user-1",
      isArchived: false,
      page: { limit: 21, offset: 0 },
    })
  })

  it("returns only the requested page and flags that more items exist", async () => {
    const { sut, recipeRepository } = await makeSut()
    recipeRepository.findMany.mockResolvedValue(Array.from({ length: 6 }, (_, index) => ({ id: `recipe-${index}` })))

    const result = await sut.execute({ limit: 5, offset: 0 })

    expect(result.recipes).toHaveLength(5)
    expect(result.pagination).toEqual({ limit: 5, offset: 0, hasMore: true })
  })
})
