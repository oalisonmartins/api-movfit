export interface FoodNutrition {
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  fibersPer100g: number | null
  totalSugarsPer100g: number | null
  addedSugarsPer100g: number | null
}

export interface TacoVarietyFood extends FoodNutrition {
  externalId: string
  name: string
}

export interface GenericFoodNames {
  pt: string[]
  en: string
  es: string
}

export interface GenericFood extends FoodNutrition {
  externalId: string
  names: GenericFoodNames
}
