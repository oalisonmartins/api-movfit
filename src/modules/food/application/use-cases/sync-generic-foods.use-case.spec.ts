import { Test } from "@nestjs/testing"
import { GenericFoodRepository } from "../../domain/repositories/generic-food.repository"
import type { GenericFood, TacoVarietyFood } from "../../domain/repositories/types/generic-food.type"
import { SyncGenericFoodsUseCase } from "./sync-generic-foods.use-case"

const NUTRITION = { fibersPer100g: null, totalSugarsPer100g: null, addedSugarsPer100g: null, fatsPer100g: 0.1 }

const APPLES: TacoVarietyFood[] = [
  {
    externalId: "221",
    name: "Maçã, Argentina, com casca, crua",
    caloriesPer100g: 63,
    proteinsPer100g: 0.2,
    carbohydratesPer100g: 16.6,
    ...NUTRITION,
  },
  {
    externalId: "222",
    name: "Maçã, Fuji, com casca, crua",
    caloriesPer100g: 56,
    proteinsPer100g: 0.3,
    carbohydratesPer100g: 15.2,
    ...NUTRITION,
  },
]

const APPLE: GenericFood = {
  externalId: "maca-crua",
  names: {
    pt: ["Maçã, com casca, crua", "Maçã, Argentina, com casca, crua", "Maçã, Fuji, com casca, crua"],
    en: "Apple, with skin, raw",
    es: "Manzana, con cáscara, cruda",
  },
  caloriesPer100g: 59.5,
  proteinsPer100g: 0.3,
  carbohydratesPer100g: 15.9,
  ...NUTRITION,
}

const makeSut = async () => {
  const genericFoodRepository = {
    findTacoVarieties: jest.fn().mockResolvedValue(APPLES),
    findAll: jest.fn().mockResolvedValue([]),
    saveMany: jest.fn().mockResolvedValue(undefined),
  }

  const module = await Test.createTestingModule({
    providers: [SyncGenericFoodsUseCase, { provide: GenericFoodRepository, useValue: genericFoodRepository }],
  }).compile()

  return { sut: module.get(SyncGenericFoodsUseCase), genericFoodRepository }
}

describe("SyncGenericFoodsUseCase", () => {
  it("creates the average food of the varieties found, with their names for the search", async () => {
    const { sut, genericFoodRepository } = await makeSut()

    await expect(sut.execute()).resolves.toBe(1)
    expect(genericFoodRepository.saveMany).toHaveBeenCalledWith([APPLE])
  })

  it("does not save an average food that did not change", async () => {
    const { sut, genericFoodRepository } = await makeSut()
    genericFoodRepository.findAll.mockResolvedValueOnce([APPLE])

    await expect(sut.execute()).resolves.toBe(0)
    expect(genericFoodRepository.saveMany).toHaveBeenCalledWith([])
  })

  it("skips groups with a single variety in the database", async () => {
    const { sut, genericFoodRepository } = await makeSut()
    genericFoodRepository.findTacoVarieties.mockResolvedValueOnce([APPLES[0]])

    await expect(sut.execute()).resolves.toBe(0)
  })
})
