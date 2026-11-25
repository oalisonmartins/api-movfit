/** Nutrientes por 100 g usados para calcular e comparar alimentos médios. */
export interface FoodNutrition {
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  fibersPer100g: number | null
  totalSugarsPer100g: number | null
  addedSugarsPer100g: number | null
}

/** Variedade da TACO usada para calcular um alimento médio. */
export interface TacoVarietyFood extends FoodNutrition {
  externalId: string
  /** Nome em português da variedade (ex.: "Maçã, Fuji, com casca, crua"). */
  name: string
}

export interface GenericFoodNames {
  /** O primeiro é o exibido; os outros são os nomes das variedades, para a busca. */
  pt: string[]
  en: string
  es: string
}

export interface GenericFood extends FoodNutrition {
  /** Chave do grupo (`GenericFoodGroup.key`). */
  externalId: string
  names: GenericFoodNames
}
