import { FoodCatalogProduct } from "../../domain/contracts/types/food-catalog-product.type"
import { isRecord } from "./is-record.helper"
import { readCaloriesPer100g } from "./read-calories-per-100g.helper"
import { readFirstBrand } from "./read-first-brand.helper"
import { readLocalizedNames } from "./read-localized-names.helper"
import { readNonNegativeNumber } from "./read-non-negative-number.helper"
import { readNutriScore } from "./read-nutri-score.helper"
import { readServingSizeInGrams } from "./read-serving-size-in-grams.helper"
import { readText } from "./read-text.helper"

export function mapOpenFoodFactsProduct(barcode: string, body: unknown): FoodCatalogProduct | null {
  if (!isRecord(body) || !isRecord(body.product)) {
    return null
  }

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
    brand: readFirstBrand(product),
    coverImageUrl: readText(product, "image_front_url") ?? readText(product, "image_url"),
    nutriScore: readNutriScore(product),
    fibersPer100g: readNonNegativeNumber(nutriments, "fiber_100g"),
    totalSugarsPer100g: readNonNegativeNumber(nutriments, "sugars_100g"),
    addedSugarsPer100g: readNonNegativeNumber(nutriments, "added-sugars_100g"),
    servingSizeInGrams: readServingSizeInGrams(product),
    name,
    fatsPer100g,
    localizedNames,
    caloriesPer100g,
    proteinsPer100g,
    carbohydratesPer100g,
  }
}
