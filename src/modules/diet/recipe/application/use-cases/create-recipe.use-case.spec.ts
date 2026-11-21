import { Test } from "@nestjs/testing"
import { UploadedImageNotOwnedError } from "src/modules/upload/application/errors/uploaded-image-not-owned.error"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RecipeRepository } from "../../domain/repositories/recipe.repository"
import { RecipeIngredientFoodsService } from "../services/recipe-ingredient-foods.service"
import { CreateRecipeUseCase } from "./create-recipe.use-case"

const PUBLIC_BASE_URL = "https://images.example.com/"

const makeSut = async () => {
  const recipeRepository = { create: jest.fn().mockResolvedValue({ id: "recipe-1" }) }

  const module = await Test.createTestingModule({
    providers: [
      CreateRecipeUseCase,
      { provide: RecipeRepository, useValue: recipeRepository },
      { provide: RecipeIngredientFoodsService, useValue: { build: jest.fn().mockResolvedValue([]) } },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => "user-1", getLanguage: () => "pt", getUnitSystem: () => "METRIC" },
      },
      {
        provide: ImageStorage,
        useValue: {
          extractKeyFromPublicUrl: (publicUrl: string) =>
            publicUrl.startsWith(PUBLIC_BASE_URL) ? publicUrl.slice(PUBLIC_BASE_URL.length) : null,
        },
      },
    ],
  }).compile()

  return { sut: module.get(CreateRecipeUseCase), recipeRepository }
}

describe("CreateRecipeUseCase", () => {
  it("accepts a cover image uploaded by the user", async () => {
    const { sut, recipeRepository } = await makeSut()
    const coverImageUrl = `${PUBLIC_BASE_URL}users/user-1/recipes/cover.jpg`

    await sut.execute({ name: "Panqueca", coverImageUrl, ingredientFoods: [{ foodId: "food-1", amount: 100 }] })

    expect(recipeRepository.create).toHaveBeenCalledWith("pt", "user-1", expect.objectContaining({ coverImageUrl }))
  })

  it("rejects a cover image uploaded by another user", async () => {
    const { sut, recipeRepository } = await makeSut()

    await expect(
      sut.execute({
        name: "Panqueca",
        coverImageUrl: `${PUBLIC_BASE_URL}users/user-2/recipes/cover.jpg`,
        ingredientFoods: [{ foodId: "food-1", amount: 100 }],
      }),
    ).rejects.toBeInstanceOf(UploadedImageNotOwnedError)
    expect(recipeRepository.create).not.toHaveBeenCalled()
  })
})
