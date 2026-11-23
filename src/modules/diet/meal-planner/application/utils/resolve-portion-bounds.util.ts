import type { FoodCategory } from "src/modules/food/domain/enums/food-category.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"

export interface PortionBounds {
  minGrams: number
  maxGrams: number
  typicalGrams: number
}

/** Faixa realista de porção (em gramas) por grupo de alimento, para uma refeição. */
const BOUNDS_BY_CATEGORY: Record<FoodCategory, PortionBounds> = {
  CEREALS_AND_GRAINS: { minGrams: 20, maxGrams: 350, typicalGrams: 120 },
  VEGETABLES: { minGrams: 30, maxGrams: 250, typicalGrams: 80 },
  FRUITS: { minGrams: 50, maxGrams: 300, typicalGrams: 130 },
  FATS_AND_OILS: { minGrams: 3, maxGrams: 25, typicalGrams: 8 },
  FISH_AND_SEAFOOD: { minGrams: 60, maxGrams: 250, typicalGrams: 120 },
  MEATS: { minGrams: 60, maxGrams: 250, typicalGrams: 120 },
  PROCESSED_MEATS: { minGrams: 15, maxGrams: 100, typicalGrams: 30 },
  DAIRY: { minGrams: 20, maxGrams: 400, typicalGrams: 170 },
  EGGS: { minGrams: 50, maxGrams: 200, typicalGrams: 100 },
  LEGUMES: { minGrams: 40, maxGrams: 250, typicalGrams: 90 },
  NUTS_AND_SEEDS: { minGrams: 10, maxGrams: 50, typicalGrams: 20 },
  SWEETS: { minGrams: 5, maxGrams: 60, typicalGrams: 20 },
  BEVERAGES: { minGrams: 100, maxGrams: 400, typicalGrams: 200 },
  PREPARED_DISHES: { minGrams: 80, maxGrams: 400, typicalGrams: 200 },
  CONDIMENTS_AND_OTHERS: { minGrams: 5, maxGrams: 60, typicalGrams: 15 },
}

/** Queijos e afins têm porção bem menor que leite e iogurte, apesar de estarem no mesmo grupo. */
const CHEESE_LIKE_BOUNDS: PortionBounds = { minGrams: 15, maxGrams: 120, typicalGrams: 40 }
const CHEESE_LIKE_MIN_PROTEINS_PER_100G = 9
const CHEESE_LIKE_MIN_CALORIES_PER_100G = 200

const isCheeseLike = (food: PlannerFood) =>
  food.category === "DAIRY" &&
  (food.proteinsPer100g >= CHEESE_LIKE_MIN_PROTEINS_PER_100G ||
    food.caloriesPer100g >= CHEESE_LIKE_MIN_CALORIES_PER_100G)

/** Porção habitual de um alimento sem grupo: a que fornece ~150 kcal. */
const TYPICAL_CALORIES_WITHOUT_CATEGORY = 150

/**
 * Alimentos muito calóricos (queijos amarelos, oleaginosas, pastas) não podem ter a mesma faixa de um laticínio
 * líquido ou de uma carne; acima desta densidade, o teto passa a ser por calorias.
 */
const DENSE_FOOD_CALORIES_PER_GRAM = 3
const MAX_CALORIES_FROM_DENSE_FOOD = 450

const resolveBoundsWithoutCategory = (caloriesPerGram: number): PortionBounds => {
  const typicalGrams = Math.min(300, Math.max(10, TYPICAL_CALORIES_WITHOUT_CATEGORY / Math.max(caloriesPerGram, 0.1)))

  return { minGrams: typicalGrams / 4, maxGrams: typicalGrams * 3, typicalGrams }
}

/** Faixa de porção (mínimo, máximo e habitual) que o otimizador respeita para o alimento em uma refeição. */
export const resolvePortionBounds = (food: PlannerFood): PortionBounds => {
  const caloriesPerGram = food.caloriesPer100g / 100
  const base = isCheeseLike(food)
    ? CHEESE_LIKE_BOUNDS
    : food.category
      ? BOUNDS_BY_CATEGORY[food.category]
      : resolveBoundsWithoutCategory(caloriesPerGram)

  const maxGrams =
    caloriesPerGram > DENSE_FOOD_CALORIES_PER_GRAM
      ? Math.max(base.minGrams, Math.min(base.maxGrams, MAX_CALORIES_FROM_DENSE_FOOD / caloriesPerGram))
      : base.maxGrams

  const typicalGrams = Math.min(maxGrams, Math.max(base.minGrams, base.typicalGrams))

  return { minGrams: base.minGrams, maxGrams, typicalGrams }
}
