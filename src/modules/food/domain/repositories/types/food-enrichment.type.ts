import type { FoodCategory } from "../../enums/food-category.enum"
import type { FoodHiddenReason } from "../../enums/food-hidden-reason.enum"
import type { FoodSource } from "../../enums/food-source.enum"
import type { FoodTag } from "../../enums/food-tag.enum"
import type { HouseholdUnit } from "../../enums/household-unit.enum"

export interface FindFoodsPendingEnrichmentInput {
  version: number
  limit: number
}

export interface FoodPendingEnrichment {
  id: string
  source: FoodSource
  externalId: string | null
  names: Record<string, string>
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  totalSugarsPer100g: number | null
  addedSugarsPer100g: number | null
}

export interface SaveFoodEnrichmentInput {
  foodId: string
  version: number
  category: FoodCategory | null
  tags: FoodTag[]
  /** Fora da busca e das sugestões (sem apagar): cru de preparo, pouco usado, sem dados ou variedade unificada. */
  isHidden: boolean
  hiddenReason: FoodHiddenReason | null
  /** Substituem as medidas de referência anteriores do alimento; as que vieram do catálogo (rótulo) são mantidas. */
  referencePortions: Array<{ unit: HouseholdUnit; gramsPerUnit: number; isDefault: boolean }>
}
