import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import { FoodSearchCatalog } from "../../domain/contracts/food-search-catalog.contract"
import type {
  FoodSearchCatalogItem,
  SearchFoodCatalogInput,
} from "../../domain/contracts/types/food-search-catalog-item.type"

const USDA_FOOD_SEARCH_URL = "https://api.nal.usda.gov/fdc/v1/foods/search"
const SEARCHED_DATA_TYPES = ["Foundation", "SR Legacy"]
const REQUEST_TIMEOUT_IN_MS = 6000
const KILOCALORIE_UNIT = "KCAL"
const ENERGY_NUTRIENT_IDS = [1008, 2048, 2047]
const PROTEIN_NUTRIENT_ID = 1003
const FAT_NUTRIENT_ID = 1004
const CARBOHYDRATE_NUTRIENT_IDS = [1005, 1050]
const FIBER_NUTRIENT_ID = 1079
const TOTAL_SUGARS_NUTRIENT_IDS = [2000, 1063]
const CALORIES_PER_GRAM = { protein: 4, carbohydrate: 4, fat: 9 }

type UnknownRecord = Record<string, unknown>

interface FoodNutrient {
  nutrientId: number
  unitName: string
  value: number
}

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const readFoodNutrients = (food: UnknownRecord): FoodNutrient[] => {
  const nutrients = food.foodNutrients

  if (!Array.isArray(nutrients)) return []

  return nutrients.flatMap(nutrient => {
    if (!isRecord(nutrient)) return []

    const { nutrientId, unitName, value } = nutrient

    if (typeof nutrientId !== "number" || typeof value !== "number" || !Number.isFinite(value)) return []

    return [{ nutrientId, unitName: typeof unitName === "string" ? unitName.toUpperCase() : "", value }]
  })
}

const findNutrientValue = (nutrients: FoodNutrient[], nutrientIds: number[], unitName?: string): number | null => {
  for (const nutrientId of nutrientIds) {
    const nutrient = nutrients.find(
      candidate => candidate.nutrientId === nutrientId && (!unitName || candidate.unitName === unitName),
    )

    if (nutrient) return Math.max(nutrient.value, 0)
  }

  return null
}

const roundToOneDecimal = (value: number) => Math.round(value * 10) / 10

const mapUsdaFood = (food: unknown): FoodSearchCatalogItem | null => {
  if (!isRecord(food)) return null

  const { fdcId, description } = food

  if (typeof fdcId !== "number" || typeof description !== "string" || description.trim().length === 0) return null

  const nutrients = readFoodNutrients(food)
  const proteinsPer100g = findNutrientValue(nutrients, [PROTEIN_NUTRIENT_ID])
  const fatsPer100g = findNutrientValue(nutrients, [FAT_NUTRIENT_ID])
  const carbohydratesPer100g = findNutrientValue(nutrients, CARBOHYDRATE_NUTRIENT_IDS)

  if (proteinsPer100g === null || fatsPer100g === null || carbohydratesPer100g === null) return null

  const caloriesPer100g =
    findNutrientValue(nutrients, ENERGY_NUTRIENT_IDS, KILOCALORIE_UNIT) ??
    roundToOneDecimal(
      proteinsPer100g * CALORIES_PER_GRAM.protein +
        carbohydratesPer100g * CALORIES_PER_GRAM.carbohydrate +
        fatsPer100g * CALORIES_PER_GRAM.fat,
    )

  return {
    externalId: String(fdcId),
    name: description.trim(),
    caloriesPer100g,
    proteinsPer100g,
    carbohydratesPer100g,
    fatsPer100g,
    fibersPer100g: findNutrientValue(nutrients, [FIBER_NUTRIENT_ID]),
    totalSugarsPer100g: findNutrientValue(nutrients, TOTAL_SUGARS_NUTRIENT_IDS),
  }
}

@Injectable()
export class UsdaFoodDataCentralCatalog extends FoodSearchCatalog {
  constructor(private readonly configService: ConfigService) {
    super()
  }

  async search({ query, limit }: SearchFoodCatalogInput): Promise<FoodSearchCatalogItem[]> {
    const apiKey = this.readApiKey()

    if (!apiKey) return []

    const url = new URL(USDA_FOOD_SEARCH_URL)
    url.searchParams.set("query", query)
    url.searchParams.set("dataType", SEARCHED_DATA_TYPES.join(","))
    url.searchParams.set("pageSize", String(limit))
    url.searchParams.set("requireAllWords", "true")

    const response = await this.request(url, apiKey)

    if (!response.ok) {
      throw new FoodCatalogUnavailableError()
    }

    const body = await this.readBody(response)

    if (!isRecord(body) || !Array.isArray(body.foods)) return []

    return body.foods.flatMap(food => {
      const item = mapUsdaFood(food)

      return item ? [item] : []
    })
  }

  private readApiKey(): string | undefined {
    return this.configService.get<string>("USDA_API_KEY")?.trim() || undefined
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
        headers: { Accept: "application/json", "X-Api-Key": apiKey },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
      })
    } catch (error) {
      throw new FoodCatalogUnavailableError({ cause: error })
    }
  }
}
