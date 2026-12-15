import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { FoodSearchCatalog } from "../../domain/contracts/food-search-catalog.contract"
import type { FoodSearchCatalogItem } from "../../domain/contracts/types/food-search-catalog-item.type"
import type { Food } from "../../domain/entities/food.entity"
import { FoodRepository } from "../../domain/repositories/food.repository"
import { FoodCatalogUnavailableError } from "../errors/food-catalog-unavailable.error"
import { ListFoodsUseCase } from "./list-foods.use-case"

const makeFood = (overrides: Partial<Food> = {}): Food => ({
  id: "food-1",
  barcode: null,
  source: "TACO",
  name: "Arroz, tipo 1, cozido",
  coverImageUrl: null,
  brand: null,
  caloriesPer100g: 128,
  proteinsPer100g: 2.5,
  carbohydratesPer100g: 28.1,
  fatsPer100g: 0.2,
  fibersPer100g: 1.6,
  addedSugarsPer100g: null,
  totalSugarsPer100g: null,
  nutriScore: null,
  createdAt: new Date("2026-11-21T00:00:00.000Z"),
  updatedAt: new Date("2026-11-21T00:00:00.000Z"),
  ...overrides,
})

const catalogItem: FoodSearchCatalogItem = {
  externalId: "169711",
  name: "Rice, white, cooked",
  caloriesPer100g: 97,
  proteinsPer100g: 2.02,
  carbohydratesPer100g: 21.1,
  fatsPer100g: 0.19,
  fibersPer100g: 1,
  totalSugarsPer100g: 0.05,
}

const makeSut = async () => {
  const foodRepository = {
    findMany: jest.fn().mockResolvedValue([]),
    saveSearchCatalogFoods: jest.fn().mockResolvedValue([]),
  }
  const foodSearchCatalog = { search: jest.fn().mockResolvedValue([catalogItem]) }

  const module = await Test.createTestingModule({
    providers: [
      ListFoodsUseCase,
      { provide: FoodRepository, useValue: foodRepository },
      { provide: FoodSearchCatalog, useValue: foodSearchCatalog },
      { provide: RequestContextService, useValue: { getLanguage: () => "pt" } },
    ],
  }).compile()

  return { sut: module.get(ListFoodsUseCase), foodRepository, foodSearchCatalog }
}

describe("ListFoodsUseCase", () => {
  it("does not query the catalog when local foods fill the page", async () => {
    const { sut, foodRepository, foodSearchCatalog } = await makeSut()
    foodRepository.findMany.mockResolvedValue([makeFood(), makeFood({ id: "food-2" })])

    const { foods } = await sut.execute({ name: "arroz", limit: 2, offset: 0 })

    expect(foods).toHaveLength(2)
    expect(foodSearchCatalog.search).not.toHaveBeenCalled()
  })

  it("completes the page with saved catalog foods", async () => {
    const { sut, foodRepository, foodSearchCatalog } = await makeSut()

    const localFood = makeFood()
    const catalogFood = makeFood({ id: "usda-food", source: "USDA", name: catalogItem.name })

    foodRepository.findMany.mockResolvedValue([localFood])
    foodRepository.saveSearchCatalogFoods.mockResolvedValue([localFood, catalogFood])

    const result = await sut.execute({
      name: "rice",
      limit: 10,
      offset: 0,
    })

    expect(foodSearchCatalog.search).toHaveBeenCalledWith({ query: "rice", limit: 10 })
    expect(foodRepository.saveSearchCatalogFoods).toHaveBeenCalledWith({
      language: "pt",
      source: "USDA",
      nameLanguage: "en",
      items: [catalogItem],
    })
    expect(result.foods.map(food => food.id)).toEqual(["food-1", "usda-food"])
  })

  it.each([
    { name: undefined, offset: 0 },
    { name: "ov", offset: 0 },
    { name: "rice", offset: 10 },
  ])("skips the catalog for name $name and offset $offset", async ({ name, offset }) => {
    const { sut, foodSearchCatalog } = await makeSut()

    await sut.execute({ name, limit: 10, offset })

    expect(foodSearchCatalog.search).not.toHaveBeenCalled()
  })

  it("returns local foods when the catalog is unavailable", async () => {
    const { sut, foodRepository, foodSearchCatalog } = await makeSut()
    foodRepository.findMany.mockResolvedValue([makeFood()])
    foodSearchCatalog.search.mockRejectedValue(new FoodCatalogUnavailableError())

    const { foods } = await sut.execute({ name: "rice", limit: 10, offset: 0 })

    expect(foods.map(food => food.id)).toEqual(["food-1"])
    expect(foodRepository.saveSearchCatalogFoods).not.toHaveBeenCalled()
  })
})
