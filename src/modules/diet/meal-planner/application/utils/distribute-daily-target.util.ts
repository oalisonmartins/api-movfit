import type { MealKind } from "../../domain/enums/meal-kind.enum"
import type { PlannerNutrients } from "../types/planner-nutrients.type"

/** Peso relativo de cada tipo de refeição nas calorias do dia (normalizado entre as refeições existentes). */
const CALORIE_WEIGHT_BY_MEAL_KIND: Record<MealKind, number> = {
  BREAKFAST: 25,
  MORNING_SNACK: 10,
  LUNCH: 32,
  AFTERNOON_SNACK: 12,
  DINNER: 28,
  SUPPER: 8,
}

/**
 * A proteína é dividida de forma mais uniforme que as calorias (metade igual entre as refeições, metade proporcional),
 * porque a síntese muscular responde melhor a doses distribuídas ao longo do dia.
 */
const EVEN_PROTEIN_SHARE = 0.5

/** Divide a meta do dia entre as refeições conforme o tipo de cada uma. A ordem do resultado é a de `mealKinds`. */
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
