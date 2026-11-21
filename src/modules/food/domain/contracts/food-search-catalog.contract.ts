import type { FoodSearchCatalogItem, SearchFoodCatalogInput } from "./types/food-search-catalog-item.type"

export abstract class FoodSearchCatalog {
  abstract search(input: SearchFoodCatalogInput): Promise<FoodSearchCatalogItem[]>
}
