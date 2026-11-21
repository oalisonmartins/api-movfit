import type { FoodCatalogProduct } from "../../domain/contracts/types/food-catalog-product.type"

const DEFAULT_FOOD_NAME_LANGUAGES = ["pt", "en", "es"]

interface BuildLocalizedFoodNamesInput {
  product: FoodCatalogProduct
  language: string
}

export const buildLocalizedFoodNames = ({
  product,
  language,
}: BuildLocalizedFoodNamesInput): Record<string, string> => {
  const languages = new Set([...DEFAULT_FOOD_NAME_LANGUAGES, language])

  return Object.fromEntries(
    [...languages].map(nameLanguage => [nameLanguage, product.localizedNames[nameLanguage] ?? product.name]),
  )
}
