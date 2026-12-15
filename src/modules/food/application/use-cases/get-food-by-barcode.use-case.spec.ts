import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { FoodCatalog } from "../../domain/contracts/food-catalog.contract"
import type { FoodCatalogProduct } from "../../domain/contracts/types/food-catalog-product.type"
import { FoodRepository } from "../../domain/repositories/food.repository"
import { FoodCatalogUnavailableError } from "../errors/food-catalog-unavailable.error"
import { FoodNotFoundByBarcodeError } from "../errors/food-not-found-by-barcode.error"
import { GetFoodByBarcodeUseCase } from "./get-food-by-barcode.use-case"

const catalogProduct: FoodCatalogProduct = {
  barcode: "7891000100103",
  name: "Nutella",
  localizedNames: { pt: "Creme de avelã" },
  brand: "Ferrero",
  coverImageUrl: "https://images.openfoodfacts.org/front.jpg",
  nutriScore: "e",
  caloriesPer100g: 539,
  proteinsPer100g: 6.3,
  carbohydratesPer100g: 57.5,
  fatsPer100g: 30.9,
  fibersPer100g: 3.4,
  totalSugarsPer100g: 56.3,
  addedSugarsPer100g: null,
  servingSizeInGrams: 15,
}

const makeSut = async () => {
  const foodRepository = {
    findByBarcode: jest.fn().mockResolvedValue(null),
    createFromCatalog: jest.fn().mockResolvedValue({ id: "created-food" }),
  }
  const foodCatalog = { findByBarcode: jest.fn().mockResolvedValue(catalogProduct) }

  const module = await Test.createTestingModule({
    providers: [
      GetFoodByBarcodeUseCase,
      { provide: FoodRepository, useValue: foodRepository },
      { provide: FoodCatalog, useValue: foodCatalog },
      { provide: RequestContextService, useValue: { getLanguage: () => "pt" } },
    ],
  }).compile()

  return { sut: module.get(GetFoodByBarcodeUseCase), foodRepository, foodCatalog }
}

describe("GetFoodByBarcodeUseCase", () => {
  it("returns the stored food without querying the catalog", async () => {
    const { sut, foodRepository, foodCatalog } = await makeSut()

    foodRepository.findByBarcode.mockResolvedValue({ id: "stored-food" })

    await expect(sut.execute({ barcode: "012345678905" })).resolves.toEqual({
      food: { id: "stored-food" },
    })
    expect(foodRepository.findByBarcode).toHaveBeenCalledWith({
      language: "pt",
      barcodes: ["012345678905", "0012345678905"],
    })
    expect(foodCatalog.findByBarcode).not.toHaveBeenCalled()
  })

  it("saves the catalog product as an open food facts food", async () => {
    const { sut, foodRepository } = await makeSut()

    await expect(sut.execute({ barcode: "7891000100103" })).resolves.toEqual({
      food: { id: "created-food" },
    })
    expect(foodRepository.createFromCatalog).toHaveBeenCalledWith(
      expect.objectContaining({
        language: "pt",
        source: "OPENFOODFACTS",
        barcode: "7891000100103",
        names: { pt: "Creme de avelã", en: "Nutella", es: "Nutella" },
        caloriesPer100g: 539,
        servingSizeInGrams: 15,
      }),
    )
  })

  it("throws when the catalog does not know the barcode", async () => {
    const { sut, foodCatalog, foodRepository } = await makeSut()
    foodCatalog.findByBarcode.mockResolvedValue(null)

    await expect(sut.execute({ barcode: "7891000100103" })).rejects.toBeInstanceOf(FoodNotFoundByBarcodeError)
    expect(foodRepository.createFromCatalog).not.toHaveBeenCalled()
  })

  it("propagates catalog failures", async () => {
    const { sut, foodCatalog } = await makeSut()
    foodCatalog.findByBarcode.mockRejectedValue(new FoodCatalogUnavailableError())

    await expect(sut.execute({ barcode: "7891000100103" })).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
  })
})
