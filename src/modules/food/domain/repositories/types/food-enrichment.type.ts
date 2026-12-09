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
  isHidden: boolean
  hiddenReason: FoodHiddenReason | null
  referencePortions: Array<{ unit: HouseholdUnit; gramsPerUnit: number; isDefault: boolean }>
}
