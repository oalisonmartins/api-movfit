import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import { FoodCatalog } from "../../domain/contracts/food-catalog.contract"
import type { FoodCatalogProduct } from "../../domain/contracts/types/food-catalog-product.type"

const OPEN_FOOD_FACTS_PRODUCT_URL = "https://world.openfoodfacts.org/api/v2/product"
const DEFAULT_USER_AGENT = "MovfitApp/1.0"
const REQUEST_TIMEOUT_IN_MS = 8000
const KILOJOULES_PER_KILOCALORIE = 4.184
const LOCALIZED_NAME_LANGUAGES = ["pt", "en", "es"] as const
const VALID_NUTRI_SCORES = ["a", "b", "c", "d", "e"]
const SERVING_UNITS_IN_GRAMS = ["g", "ml"]
const MAX_SERVING_SIZE_IN_GRAMS = 1000
const REQUESTED_FIELDS = [
  "code",
  "product_name",
  ...LOCALIZED_NAME_LANGUAGES.map(language => `product_name_${language}`),
  "brands",
  "image_front_url",
  "image_url",
  "nutriscore_grade",
  "nutriments",
  "serving_quantity",
  "serving_quantity_unit",
]

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const readText = (record: UnknownRecord, key: string): string | null => {
  const value = record[key]

  if (typeof value !== "string") return null

  const trimmedValue = value.trim()

  return trimmedValue.length > 0 ? trimmedValue : null
}

const readNonNegativeNumber = (record: UnknownRecord, key: string): number | null => {
  const value = record[key]
  const numericValue = typeof value === "string" ? Number(value) : value

  if (typeof numericValue !== "number" || !Number.isFinite(numericValue) || numericValue < 0) return null

  return numericValue
}

const readCaloriesPer100g = (nutriments: UnknownRecord): number | null => {
  const kilocalories = readNonNegativeNumber(nutriments, "energy-kcal_100g")

  if (kilocalories !== null) return kilocalories

  const kilojoules = readNonNegativeNumber(nutriments, "energy-kj_100g")

  return kilojoules === null ? null : Math.round((kilojoules / KILOJOULES_PER_KILOCALORIE) * 10) / 10
}

const readLocalizedNames = (product: UnknownRecord): Record<string, string> =>
  Object.fromEntries(
    LOCALIZED_NAME_LANGUAGES.flatMap(language => {
      const localizedName = readText(product, `product_name_${language}`)
      return localizedName ? [[language, localizedName]] : []
    }),
  )

const readFirstBrand = (product: UnknownRecord): string | null => {
  const brands = readText(product, "brands")

  if (!brands) return null

  return brands.split(",")[0]?.trim() || null
}

const readNutriScore = (product: UnknownRecord): string | null => {
  const nutriScore = readText(product, "nutriscore_grade")?.toLowerCase()

  return nutriScore && VALID_NUTRI_SCORES.includes(nutriScore) ? nutriScore : null
}

/** Porção do rótulo; mL conta como grama (densidade ~1), outras unidades são ignoradas. */
const readServingSizeInGrams = (product: UnknownRecord): number | null => {
  const servingQuantity = readNonNegativeNumber(product, "serving_quantity")
  const servingUnit = readText(product, "serving_quantity_unit")?.toLowerCase() ?? "g"

  if (servingQuantity === null || servingQuantity === 0 || servingQuantity > MAX_SERVING_SIZE_IN_GRAMS) return null

  return SERVING_UNITS_IN_GRAMS.includes(servingUnit) ? servingQuantity : null
}

const mapOpenFoodFactsProduct = (barcode: string, body: unknown): FoodCatalogProduct | null => {
  if (!isRecord(body) || !isRecord(body.product)) return null

  const product = body.product
  const nutriments = isRecord(product.nutriments) ? product.nutriments : {}
  const localizedNames = readLocalizedNames(product)
  const name = readText(product, "product_name") ?? Object.values(localizedNames)[0] ?? null

  const caloriesPer100g = readCaloriesPer100g(nutriments)
  const proteinsPer100g = readNonNegativeNumber(nutriments, "proteins_100g")
  const carbohydratesPer100g = readNonNegativeNumber(nutriments, "carbohydrates_100g")
  const fatsPer100g = readNonNegativeNumber(nutriments, "fat_100g")

  if (
    name === null ||
    caloriesPer100g === null ||
    proteinsPer100g === null ||
    carbohydratesPer100g === null ||
    fatsPer100g === null
  ) {
    return null
  }

  return {
    barcode: readText(body, "code") ?? barcode,
    name,
    localizedNames,
    brand: readFirstBrand(product),
    coverImageUrl: readText(product, "image_front_url") ?? readText(product, "image_url"),
    nutriScore: readNutriScore(product),
    caloriesPer100g,
    proteinsPer100g,
    carbohydratesPer100g,
    fatsPer100g,
    fibersPer100g: readNonNegativeNumber(nutriments, "fiber_100g"),
    totalSugarsPer100g: readNonNegativeNumber(nutriments, "sugars_100g"),
    addedSugarsPer100g: readNonNegativeNumber(nutriments, "added-sugars_100g"),
    servingSizeInGrams: readServingSizeInGrams(product),
  }
}

@Injectable()
export class OpenFoodFactsFoodCatalog extends FoodCatalog {
  constructor(private readonly configService: ConfigService) {
    super()
  }

  async findByBarcode(barcode: string): Promise<FoodCatalogProduct | null> {
    const url = new URL(`${OPEN_FOOD_FACTS_PRODUCT_URL}/${encodeURIComponent(barcode)}`)
    url.searchParams.set("fields", REQUESTED_FIELDS.join(","))

    const response = await this.request(url)

    if (response.status === 404) return null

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
    try {
      return await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": this.configService.get<string>("OPEN_FOOD_FACTS_USER_AGENT") || DEFAULT_USER_AGENT,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
      })
    } catch (error) {
      throw new FoodCatalogUnavailableError({ cause: error })
    }
  }
}
