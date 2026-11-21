export interface SearchFoodCatalogInput {
  query: string
  limit: number
}

export interface FoodSearchCatalogItem {
  externalId: string
  name: string
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  fibersPer100g: number | null
  totalSugarsPer100g: number | null
}
