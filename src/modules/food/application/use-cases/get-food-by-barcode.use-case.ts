import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { FoodCatalog } from "../../domain/contracts/food-catalog.contract"
import type { Food } from "../../domain/entities/food.entity"
import { FoodRepository } from "../../domain/repositories/food.repository"
import { FoodNotFoundByBarcodeError } from "../errors/food-not-found-by-barcode.error"
import type { GetFoodByBarcodeInput } from "../types/get-food-by-barcode.type"
import { buildLocalizedFoodNames } from "../utils/build-localized-food-names.util"
import { listBarcodeCandidates } from "../utils/list-barcode-candidates.util"

@Injectable()
export class GetFoodByBarcodeUseCase {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly foodCatalog: FoodCatalog,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ barcode }: GetFoodByBarcodeInput): Promise<Food> {
    const language = this.requestContext.getLanguage()

    const storedFood = await this.foodRepository.findByBarcode({
      language,
      barcodes: listBarcodeCandidates(barcode),
    })

    if (storedFood) {
      return storedFood
    }

    const product = await this.foodCatalog.findByBarcode(barcode)

    if (!product) {
      throw new FoodNotFoundByBarcodeError()
    }

    return this.foodRepository.createFromCatalog({
      language,
      source: "OPENFOODFACTS",
      barcode: product.barcode,
      names: buildLocalizedFoodNames({ product, language }),
      brand: product.brand,
      coverImageUrl: product.coverImageUrl,
      nutriScore: product.nutriScore,
      caloriesPer100g: product.caloriesPer100g,
      proteinsPer100g: product.proteinsPer100g,
      carbohydratesPer100g: product.carbohydratesPer100g,
      fatsPer100g: product.fatsPer100g,
      fibersPer100g: product.fibersPer100g,
      totalSugarsPer100g: product.totalSugarsPer100g,
      servingSizeInGrams: product.servingSizeInGrams,
      addedSugarsPer100g: product.addedSugarsPer100g,
    })
  }
}
