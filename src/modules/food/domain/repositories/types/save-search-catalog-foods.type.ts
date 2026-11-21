import type { FoodSearchCatalogItem } from "../../contracts/types/food-search-catalog-item.type"
import type { FoodSource } from "../../enums/food-source.enum"

export interface SaveSearchCatalogFoodsInput {
  language: string
  source: FoodSource
  nameLanguage: string
  items: FoodSearchCatalogItem[]
}
