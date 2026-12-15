import { MAX_SERVING_SIZE_IN_GRAMS, SERVING_UNITS_IN_GRAMS } from "../constants/open-food-facts.constant"
import { UnknownRecord } from "../types/unknown-record.type"
import { readNonNegativeNumber } from "./read-non-negative-number.helper"
import { readText } from "./read-text.helper"

export function readServingSizeInGrams(product: UnknownRecord): number | null {
  const servingQuantity = readNonNegativeNumber(product, "serving_quantity")
  const servingUnit = readText(product, "serving_quantity_unit")?.toLowerCase() ?? "g"

  if (servingQuantity === null || servingQuantity === 0 || servingQuantity > MAX_SERVING_SIZE_IN_GRAMS) {
    return null
  }

  return SERVING_UNITS_IN_GRAMS.includes(servingUnit) ? servingQuantity : null
}
