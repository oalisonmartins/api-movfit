import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { FoodCatalog } from "../../domain/contracts/food-catalog.contract"
import { FoodRepository } from "../../domain/repositories/food.repository"
import { FoodNotFoundByBarcodeError } from "../errors/food-not-found-by-barcode.error"
import type { GetFoodByBarcodeInput, GetFoodByBarcodeOutput } from "../types/get-food-by-barcode.type"
import { buildLocalizedFoodNames } from "../utils/build-localized-food-names.util"
import { listBarcodeCandidates } from "../utils/list-barcode-candidates.util"

@Injectable()
export class GetFoodByBarcodeUseCase {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly foodCatalog: FoodCatalog,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ barcode }: GetFoodByBarcodeInput): Promise<GetFoodByBarcodeOutput> {
    const language = this.requestContext.getLanguage()

    const storedFood = await this.foodRepository.findByBarcode({
      language,
      barcodes: listBarcodeCandidates(barcode),
    })

    if (storedFood) {
      return { food: storedFood }
    }

    const product = await this.foodCatalog.findByBarcode(barcode)

    if (!product) {
      throw new FoodNotFoundByBarcodeError()
    }

    const food = await this.foodRepository.createFromCatalog({
      ...product,
      language,
      source: "OPENFOODFACTS",
      names: buildLocalizedFoodNames({ product, language }),
    })

    return { food }
  }
}
