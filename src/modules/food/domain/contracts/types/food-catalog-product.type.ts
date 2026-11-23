export interface FoodCatalogProduct {
  barcode: string
  name: string
  localizedNames: Record<string, string>
  brand: string | null
  coverImageUrl: string | null
  nutriScore: string | null
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  fibersPer100g: number | null
  totalSugarsPer100g: number | null
  addedSugarsPer100g: number | null
  /** Porção do rótulo em gramas (ou mL, tratado como grama), quando o catálogo informa. */
  servingSizeInGrams: number | null
}
