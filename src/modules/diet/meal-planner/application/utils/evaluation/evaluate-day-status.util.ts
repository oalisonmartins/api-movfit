import type { MealMacroKey } from "../../../domain/enums/meal-macro-key.enum"
import type { DayStatus } from "../../types/day-status.type"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { evaluateNutrient } from "./evaluate-nutrient.util"

const DAY_CALORIE_TOLERANCE = 0.1
const DAY_MACRO_TOLERANCE_IN_GRAMS = 0.5

interface EvaluateDayStatusInput {
  dailyTarget: PlannerNutrients
  totals: PlannerNutrients
}

export const evaluateDayStatus = ({ dailyTarget, totals }: EvaluateDayStatusInput): DayStatus => {
  const calorieDeviation =
    dailyTarget.calories > 0 ? (totals.calories - dailyTarget.calories) / dailyTarget.calories : 0
  const evaluateMacro = (key: MealMacroKey) =>
    evaluateNutrient({
      target: dailyTarget[key],
      total: totals[key],
      deviation: totals[key] - dailyTarget[key],
      tolerance: DAY_MACRO_TOLERANCE_IN_GRAMS,
    })

  return {
    calories: evaluateNutrient({
      target: dailyTarget.calories,
      total: totals.calories,
      deviation: calorieDeviation,
      tolerance: DAY_CALORIE_TOLERANCE,
    }),
    macros: {
      proteinsInGrams: evaluateMacro("proteinsInGrams"),
      carbohydratesInGrams: evaluateMacro("carbohydratesInGrams"),
      fatsInGrams: evaluateMacro("fatsInGrams"),
    },
  }
}
