import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"
import { calculateCalorieShare } from "../nutrients/calculate-calorie-share.util"

const KCAL_PER_GRAM = { protein: 4, carbohydrate: 4, fat: 9 } as const

const PROTEIN_SOURCE_SHARE = 0.25
const MIN_PROTEIN_PER_100G = 6

export const isProteinSource = (food: PlannerFood): boolean =>
  food.proteinsPer100g >= MIN_PROTEIN_PER_100G &&
  calculateCalorieShare(food, food.proteinsPer100g, KCAL_PER_GRAM.protein) >= PROTEIN_SOURCE_SHARE
