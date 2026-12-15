import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import { FoodCatalog } from "../../domain/contracts/food-catalog.contract"
import type { FoodCatalogProduct } from "../../domain/contracts/types/food-catalog-product.type"
import { REQUEST_TIMEOUT_IN_MS, REQUESTED_FIELDS } from "../constants/open-food-facts.constant"
import { mapOpenFoodFactsProduct } from "../helpers/map-open-food-facts-product.helper"

@Injectable()
export class OpenFoodFactsFoodCatalog extends FoodCatalog {
  constructor(private readonly configService: ConfigService) {
    super()
  }

  async findByBarcode(barcode: string): Promise<FoodCatalogProduct | null> {
    const openFoodFactsProductUrl = this.configService.getOrThrow<string>("OPEN_FOOD_FACTS_PRODUCT_URL")

    const url = new URL(`${openFoodFactsProductUrl}/${encodeURIComponent(barcode)}`)
    url.searchParams.set("fields", REQUESTED_FIELDS.join(","))

    const response = await this.request(url)

    if (response.status === 404) {
      return null
    }

    if (!response.ok) {
      throw new FoodCatalogUnavailableError()
    }

    const body = await this.readBody(response)

    return mapOpenFoodFactsProduct(barcode, body)
  }

  private async readBody(response: Response): Promise<unknown> {
    try {
      return await response.json()
    } catch (error) {
      throw new FoodCatalogUnavailableError({ cause: error })
    }
  }

  private async request(url: URL): Promise<Response> {
    const userAgent = this.configService.getOrThrow<string>("OPEN_FOOD_FACTS_USER_AGENT")

    try {
      return await fetch(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
        headers: {
          Accept: "application/json",
          "User-Agent": userAgent,
        },
      })
    } catch (error) {
      throw new FoodCatalogUnavailableError({ cause: error })
    }
  }
}
