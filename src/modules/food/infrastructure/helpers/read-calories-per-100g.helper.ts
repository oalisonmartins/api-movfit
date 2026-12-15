import { KILOJOULES_PER_KILOCALORIE } from "../constants/open-food-facts.constant"
import { UnknownRecord } from "../types/unknown-record.type"
import { readNonNegativeNumber } from "./read-non-negative-number.helper"

export function readCaloriesPer100g(nutriments: UnknownRecord): number | null {
  const kilocalories = readNonNegativeNumber(nutriments, "energy-kcal_100g")

  if (kilocalories !== null) {
    return kilocalories
  }

  const kilojoules = readNonNegativeNumber(nutriments, "energy-kj_100g")

  return kilojoules === null ? null : Math.round((kilojoules / KILOJOULES_PER_KILOCALORIE) * 10) / 10
}
