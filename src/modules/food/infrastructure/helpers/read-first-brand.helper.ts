import { UnknownRecord } from "../types/unknown-record.type"
import { readText } from "./read-text.helper"

export function readFirstBrand(product: UnknownRecord): string | null {
  const brands = readText(product, "brands")

  if (!brands) {
    return null
  }

  return brands.split(",")[0]?.trim() || null
}
