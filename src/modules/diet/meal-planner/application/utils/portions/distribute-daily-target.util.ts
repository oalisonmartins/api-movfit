import type { MealKind } from "../../../domain/enums/meal-kind.enum"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"

const CALORIE_WEIGHT_BY_MEAL_KIND: Record<MealKind, number> = {
  BREAKFAST: 25,
  MORNING_SNACK: 10,
  LUNCH: 32,
  AFTERNOON_SNACK: 12,
  DINNER: 28,
  SUPPER: 8,
}

const EVEN_PROTEIN_SHARE = 0.5

export const distributeDailyTarget = (
  dailyTarget: PlannerNutrients,
  mealKinds: readonly MealKind[],
): PlannerNutrients[] => {
  if (mealKinds.length === 0) return []

  const totalWeight = mealKinds.reduce((sum, kind) => sum + CALORIE_WEIGHT_BY_MEAL_KIND[kind], 0)

  return mealKinds.map(kind => {
    const calorieShare = CALORIE_WEIGHT_BY_MEAL_KIND[kind] / totalWeight
    const proteinShare = EVEN_PROTEIN_SHARE / mealKinds.length + (1 - EVEN_PROTEIN_SHARE) * calorieShare

    return {
      calories: dailyTarget.calories * calorieShare,
      proteinsInGrams: dailyTarget.proteinsInGrams * proteinShare,
      carbohydratesInGrams: dailyTarget.carbohydratesInGrams * calorieShare,
      fatsInGrams: dailyTarget.fatsInGrams * calorieShare,
      fibersInGrams: dailyTarget.fibersInGrams * calorieShare,
    }
  })
}
