import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"

/** Ordem fixa dos nutrientes nos vetores usados pelo otimizador. */
export const PLANNER_NUTRIENT_KEYS = [
  "calories",
  "proteinsInGrams",
  "carbohydratesInGrams",
  "fatsInGrams",
  "fibersInGrams",
] as const satisfies ReadonlyArray<keyof PlannerNutrients>

export const ZERO_NUTRIENTS: PlannerNutrients = {
  calories: 0,
  proteinsInGrams: 0,
  carbohydratesInGrams: 0,
  fatsInGrams: 0,
  fibersInGrams: 0,
}

export const toNutrientVector = (nutrients: PlannerNutrients): number[] =>
  PLANNER_NUTRIENT_KEYS.map(key => nutrients[key])

export const fromNutrientVector = (vector: readonly number[]): PlannerNutrients => ({
  calories: vector[0],
  proteinsInGrams: vector[1],
  carbohydratesInGrams: vector[2],
  fatsInGrams: vector[3],
  fibersInGrams: vector[4],
})

export const getNutrientsPerGram = (food: PlannerFood): number[] => [
  food.caloriesPer100g / 100,
  food.proteinsPer100g / 100,
  food.carbohydratesPer100g / 100,
  food.fatsPer100g / 100,
  (food.fibersPer100g ?? 0) / 100,
]

export const calculatePlannerFoodNutrients = (food: PlannerFood, grams: number): PlannerNutrients =>
  fromNutrientVector(getNutrientsPerGram(food).map(perGram => perGram * grams))

export const sumNutrients = (items: readonly PlannerNutrients[]): PlannerNutrients =>
  items.reduce(
    (sum, item) => fromNutrientVector(PLANNER_NUTRIENT_KEYS.map(key => sum[key] + item[key])),
    ZERO_NUTRIENTS,
  )

export const subtractNutrients = (minuend: PlannerNutrients, subtrahend: PlannerNutrients): PlannerNutrients =>
  fromNutrientVector(PLANNER_NUTRIENT_KEYS.map(key => minuend[key] - subtrahend[key]))

export const scaleNutrients = (nutrients: PlannerNutrients, factor: number): PlannerNutrients =>
  fromNutrientVector(PLANNER_NUTRIENT_KEYS.map(key => nutrients[key] * factor))
