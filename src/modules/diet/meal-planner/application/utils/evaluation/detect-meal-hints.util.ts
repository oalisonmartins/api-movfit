import type { MealPlanHint } from "../../../domain/enums/meal-plan-hint.enum"
import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"
import type { MealFit } from "../../types/meal-portion-plan.type"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { isCarbohydrateSource } from "../food-classification/is-carbohydrate-source.util"
import { isFatSource } from "../food-classification/is-fat-source.util"
import { isProteinSource } from "../food-classification/is-protein-source.util"

interface DetectMealHintsInput {
  foods: readonly PlannerFood[]
  hasFixedItems: boolean
  target: PlannerNutrients
  fixedNutrients: PlannerNutrients
  fit: MealFit
}

const FIXED_CALORIES_TOLERANCE = 1.1
const CALORIE_DEVIATION_FOR_HINT = 0.15

export const detectMealHints = ({
  foods,
  hasFixedItems,
  target,
  fixedNutrients,
  fit,
}: DetectMealHintsInput): MealPlanHint[] => {
  if (foods.length === 0 && !hasFixedItems) return ["EMPTY_MEAL"]

  const hints: MealPlanHint[] = []
  const { deviation } = fit

  if (fixedNutrients.calories > target.calories * FIXED_CALORIES_TOLERANCE) hints.push("FIXED_AMOUNTS_EXCEED_TARGET")

  if (deviation.proteinsInGrams < -0.15 && !foods.some(isProteinSource)) {
    hints.push("MISSING_PROTEIN_SOURCE")
  }

  if (target.carbohydratesInGrams > 10 && deviation.carbohydratesInGrams < -0.25 && !foods.some(isCarbohydrateSource)) {
    hints.push("MISSING_CARBOHYDRATE_SOURCE")
  }

  if (target.fatsInGrams > 5 && deviation.fatsInGrams < -0.35 && !foods.some(isFatSource)) {
    hints.push("MISSING_FAT_SOURCE")
  }

  if (deviation.calories > CALORIE_DEVIATION_FOR_HINT && !hints.includes("FIXED_AMOUNTS_EXCEED_TARGET")) {
    hints.push("TOO_MANY_CALORIES")
  }

  if (deviation.calories < -CALORIE_DEVIATION_FOR_HINT) hints.push("TOO_FEW_CALORIES")

  return hints
}
