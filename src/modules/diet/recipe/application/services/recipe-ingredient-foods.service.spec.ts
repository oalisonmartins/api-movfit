import { Test } from "@nestjs/testing"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { RecipeIngredientFoodsService } from "./recipe-ingredient-foods.service"

const FOOD = {
  caloriesPer100g: 100,
  proteinsPer100g: 10,
  carbohydratesPer100g: 10,
  fatsPer100g: 1,
  fibersPer100g: null,
  addedSugarsPer100g: null,
  totalSugarsPer100g: null,
}

const makeSut = async (findManyByIds: jest.Mock) => {
  const module = await Test.createTestingModule({
    providers: [RecipeIngredientFoodsService, { provide: FoodRepository, useValue: { findManyByIds } }],
  }).compile()

  return module.get(RecipeIngredientFoodsService)
}

describe("RecipeIngredientFoodsService", () => {
  it("loads all the ingredient foods with one query, however many there are", async () => {
    const findManyByIds = jest
      .fn()
      .mockImplementation(async (_language: string, foodIds: string[]) => foodIds.map(id => ({ ...FOOD, id })))
    const sut = await makeSut(findManyByIds)
    const ingredientFoods = Array.from({ length: 30 }, (_, index) => ({ foodId: `food-${index}`, amount: 200 }))

    const result = await sut.build({ language: "pt", unitSystem: "METRIC", ingredientFoods })

    expect(findManyByIds).toHaveBeenCalledTimes(1)
    expect(result.map(food => food.foodId)).toEqual(ingredientFoods.map(food => food.foodId))
    expect(result[0]).toMatchObject({ amountInGrams: 200, calories: 200 })
  })

  it("rejects an unknown ingredient food", async () => {
    const sut = await makeSut(jest.fn().mockResolvedValue([]))

    await expect(
      sut.build({ language: "pt", unitSystem: "METRIC", ingredientFoods: [{ foodId: "food-1", amount: 100 }] }),
    ).rejects.toBeInstanceOf(FoodNotFoundError)
  })
})
