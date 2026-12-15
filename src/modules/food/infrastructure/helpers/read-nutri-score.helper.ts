import { VALID_NUTRI_SCORES } from "../constants/open-food-facts.constant"
import { UnknownRecord } from "../types/unknown-record.type"
import { readText } from "./read-text.helper"

export function readNutriScore(product: UnknownRecord): string | null {
  const nutriScore = readText(product, "nutriscore_grade")?.toLowerCase()
  return nutriScore && VALID_NUTRI_SCORES.includes(nutriScore) ? nutriScore : null
}
