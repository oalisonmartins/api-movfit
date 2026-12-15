import { LOCALIZED_NAME_LANGUAGES } from "../constants/open-food-facts.constant"
import { UnknownRecord } from "../types/unknown-record.type"
import { readText } from "./read-text.helper"

export function readLocalizedNames(product: UnknownRecord): Record<string, string> {
  return Object.fromEntries(
    LOCALIZED_NAME_LANGUAGES.flatMap(language => {
      const localizedName = readText(product, `product_name_${language}`)

      return localizedName ? [[language, localizedName]] : []
    }),
  )
}
