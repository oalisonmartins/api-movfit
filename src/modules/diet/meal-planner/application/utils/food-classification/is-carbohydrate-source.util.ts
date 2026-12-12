import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"
import { calculateCalorieShare } from "../nutrients/calculate-calorie-share.util"

const KCAL_PER_GRAM = { protein: 4, carbohydrate: 4, fat: 9 } as const

const CARBOHYDRATE_SOURCE_SHARE = 0.45
const MIN_CARBOHYDRATES_PER_100G = 10

export const isCarbohydrateSource = (food: PlannerFood): boolean =>
  food.carbohydratesPer100g >= MIN_CARBOHYDRATES_PER_100G &&
  calculateCalorieShare(food, food.carbohydratesPer100g, KCAL_PER_GRAM.carbohydrate) >= CARBOHYDRATE_SOURCE_SHARE
