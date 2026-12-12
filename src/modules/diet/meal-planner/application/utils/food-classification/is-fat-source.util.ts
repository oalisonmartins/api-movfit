import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"
import { calculateCalorieShare } from "../nutrients/calculate-calorie-share.util"

const KCAL_PER_GRAM = { protein: 4, carbohydrate: 4, fat: 9 } as const

const FAT_SOURCE_SHARE = 0.45
const MIN_FATS_PER_100G = 5

export const isFatSource = (food: PlannerFood): boolean =>
  food.fatsPer100g >= MIN_FATS_PER_100G &&
  calculateCalorieShare(food, food.fatsPer100g, KCAL_PER_GRAM.fat) >= FAT_SOURCE_SHARE
