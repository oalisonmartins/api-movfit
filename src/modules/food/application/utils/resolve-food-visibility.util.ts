import { findGenericGroupOfTacoFood, UNCOMMON_TACO_EXTERNAL_IDS } from "../../domain/constants/food-curation.constant"
import type { FoodHiddenReason } from "../../domain/enums/food-hidden-reason.enum"
import type { FoodSource } from "../../domain/enums/food-source.enum"
import type { FoodTag } from "../../domain/enums/food-tag.enum"

export interface ResolveFoodVisibilityInput {
  source: FoodSource
  externalId: string | null
  tags: readonly FoodTag[]
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
}

export interface FoodVisibility {
  isHidden: boolean
  hiddenReason: FoodHiddenReason | null
}

const VISIBLE: FoodVisibility = { isHidden: false, hiddenReason: null }

const hide = (hiddenReason: FoodHiddenReason): FoodVisibility => ({ isHidden: true, hiddenReason })

const hasNoNutritionData = (food: ResolveFoodVisibilityInput) =>
  food.caloriesPer100g === 0 && food.proteinsPer100g + food.carbohydratesPer100g + food.fatsPer100g === 0

/**
 * Decide se o alimento aparece na busca e nas sugestões. Some da lista (sem ser apagado) o que não tem dados, a
 * variedade que virou um alimento médio, o ingrediente cru de preparo e o que é pouco usado no dia a dia. Produtos
 * lidos por código de barras seguem a mesma regra na busca, mas continuam acessíveis pelo código.
 */
export const resolveFoodVisibility = (food: ResolveFoodVisibilityInput): FoodVisibility => {
  if (hasNoNutritionData(food)) return hide("NO_NUTRITION_DATA")

  const tacoExternalId = food.source === "TACO" ? food.externalId : null

  if (tacoExternalId && findGenericGroupOfTacoFood(tacoExternalId)) return hide("MERGED_VARIETY")
  if (food.tags.includes("RAW_INGREDIENT")) return hide("RAW_INGREDIENT")
  if (tacoExternalId && UNCOMMON_TACO_EXTERNAL_IDS.has(tacoExternalId)) return hide("UNCOMMON")

  return VISIBLE
}
