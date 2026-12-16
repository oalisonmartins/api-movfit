import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import { FoodSearchCatalog } from "../../domain/contracts/food-search-catalog.contract"
import type {
  FoodSearchCatalogItem,
  SearchFoodCatalogInput,
} from "../../domain/contracts/types/food-search-catalog-item.type"
import {
  DEFAULT_FOOD_SEARCH_URL,
  REQUEST_TIMEOUT_IN_MS,
  SEARCHED_DATA_TYPES,
} from "../constants/usda-food-data-central.constant"
import { isRecord } from "../helpers/is-record.helper"
import { mapUSDAFood } from "../helpers/map-usda-food.helper"

@Injectable()
export class USDAFoodDataCentralCatalog extends FoodSearchCatalog {
  constructor(private readonly configService: ConfigService) {
    super()
  }

  async search({ query, limit }: SearchFoodCatalogInput): Promise<FoodSearchCatalogItem[]> {
    const apiKey = this.readApiKey()

    if (!apiKey) {
      return []
    }

    const searchUrl = this.configService.get<string>("USDA_FOOD_SEARCH_URL")

    const url = new URL(searchUrl || DEFAULT_FOOD_SEARCH_URL)
    url.searchParams.set("query", query)
    url.searchParams.set("dataType", SEARCHED_DATA_TYPES.join(","))
    url.searchParams.set("pageSize", String(limit))
    url.searchParams.set("requireAllWords", "true")

    const response = await this.request(url, apiKey)

    if (!response.ok) {
      throw new FoodCatalogUnavailableError()
    }

    const body = await this.readBody(response)

    if (!isRecord(body) || !Array.isArray(body.foods)) {
      return []
    }

    return body.foods.flatMap((food: unknown) => {
      const item = mapUSDAFood(food)
      return item ? [item] : []
    })
  }

  private readApiKey(): string | undefined {
    return this.configService.get<string>("USDA_API_KEY")
  }

  private async readBody(response: Response): Promise<unknown> {
    try {
      return await response.json()
    } catch (error) {
      throw new FoodCatalogUnavailableError({ cause: error })
    }
  }

  private async request(url: URL, apiKey: string): Promise<Response> {
    try {
      return await fetch(url, {
        headers: {
          Accept: "application/json",
          "X-Api-Key": apiKey,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
      })
    } catch (error) {
      throw new FoodCatalogUnavailableError({ cause: error })
    }
  }
}
