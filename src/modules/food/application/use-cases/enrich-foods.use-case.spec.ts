import { Test } from "@nestjs/testing"
import { FOOD_ENRICHMENT_BATCH_SIZE, FOOD_ENRICHMENT_VERSION } from "../../domain/constants/food-enrichment.constant"
import { FoodEnrichmentRepository } from "../../domain/repositories/food-enrichment.repository"
import type { FoodPendingEnrichment } from "../../domain/repositories/types/food-enrichment.type"
import { EnrichFoodsUseCase } from "./enrich-foods.use-case"

const makeFood = (overrides: Partial<FoodPendingEnrichment> = {}): FoodPendingEnrichment => ({
  id: "food-1",
  source: "TACO",
  externalId: "567",
  names: { pt: "Feijão, preto, cozido" },
  caloriesPer100g: 77,
  proteinsPer100g: 4.5,
  carbohydratesPer100g: 14,
  fatsPer100g: 0.5,
  totalSugarsPer100g: null,
  addedSugarsPer100g: null,
  ...overrides,
})

const makeSut = async () => {
  const foodEnrichmentRepository = {
    findPending: jest.fn().mockResolvedValue([]),
    saveMany: jest.fn().mockResolvedValue(undefined),
  }

  const module = await Test.createTestingModule({
    providers: [EnrichFoodsUseCase, { provide: FoodEnrichmentRepository, useValue: foodEnrichmentRepository }],
  }).compile()

  return { sut: module.get(EnrichFoodsUseCase), foodEnrichmentRepository }
}

describe("EnrichFoodsUseCase", () => {
  it("saves the category, tags and reference portions of each pending food", async () => {
    const { sut, foodEnrichmentRepository } = await makeSut()
    foodEnrichmentRepository.findPending.mockResolvedValueOnce([makeFood()])

    await expect(sut.execute()).resolves.toBe(1)
    expect(foodEnrichmentRepository.findPending).toHaveBeenCalledWith({
      version: FOOD_ENRICHMENT_VERSION,
      limit: FOOD_ENRICHMENT_BATCH_SIZE,
    })
    expect(foodEnrichmentRepository.saveMany).toHaveBeenCalledWith([
      {
        foodId: "food-1",
        version: FOOD_ENRICHMENT_VERSION,
        category: "LEGUMES",
        tags: [],
        // Feijão preto virou parte do "Feijão, cozido" médio: fica fora da busca, mas continua com medidas caseiras.
        isHidden: true,
        hiddenReason: "MERGED_VARIETY",
        referencePortions: [
          { unit: "LADLE", gramsPerUnit: 86, isDefault: true },
          { unit: "TABLESPOON", gramsPerUnit: 17, isDefault: false },
        ],
      },
    ])
  })

  it("keeps fetching while the batches are full", async () => {
    const { sut, foodEnrichmentRepository } = await makeSut()
    const fullBatch = Array.from({ length: FOOD_ENRICHMENT_BATCH_SIZE }, (_, index) =>
      makeFood({ id: `food-${index}` }),
    )
    foodEnrichmentRepository.findPending
      .mockResolvedValueOnce(fullBatch)
      .mockResolvedValueOnce([makeFood({ id: "last" })])

    await expect(sut.execute()).resolves.toBe(FOOD_ENRICHMENT_BATCH_SIZE + 1)
    expect(foodEnrichmentRepository.saveMany).toHaveBeenCalledTimes(2)
  })

  it("does nothing when every food is up to date", async () => {
    const { sut, foodEnrichmentRepository } = await makeSut()

    await expect(sut.execute()).resolves.toBe(0)
    expect(foodEnrichmentRepository.saveMany).not.toHaveBeenCalled()
  })
})
