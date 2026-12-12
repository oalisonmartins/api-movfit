import type { MealGuidance } from "../../../domain/enums/meal-guidance.enum"
import type { MealIssue } from "../../../domain/enums/meal-issue.enum"
import { MEAL_MACRO_KEYS, type MealMacroKey } from "../../../domain/enums/meal-macro-key.enum"
import type { MealPlanHint } from "../../../domain/enums/meal-plan-hint.enum"
import type { MealFit } from "../../types/meal-portion-plan.type"
import type { MealStatus } from "../../types/meal-status.type"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { evaluateNutrient } from "./evaluate-nutrient.util"

const MEAL_CALORIE_TOLERANCE = 0.07
const MEAL_MACRO_TOLERANCE = 0.1

const MISSING_SOURCE_HINTS: ReadonlySet<MealPlanHint> = new Set([
  "MISSING_PROTEIN_SOURCE",
  "MISSING_CARBOHYDRATE_SOURCE",
  "MISSING_FAT_SOURCE",
])

const MACRO_ISSUES: Record<MealMacroKey, { missing: MealIssue; exceeded: MealIssue }> = {
  proteinsInGrams: { missing: "MISSING_PROTEINS", exceeded: "EXCEEDED_PROTEINS" },
  carbohydratesInGrams: { missing: "MISSING_CARBOHYDRATES", exceeded: "EXCEEDED_CARBOHYDRATES" },
  fatsInGrams: { missing: "MISSING_FATS", exceeded: "EXCEEDED_FATS" },
}

const findMissingSource = (hints: readonly MealPlanHint[]) =>
  hints.find((hint): hint is "MISSING_PROTEIN_SOURCE" | "MISSING_CARBOHYDRATE_SOURCE" | "MISSING_FAT_SOURCE" =>
    MISSING_SOURCE_HINTS.has(hint),
  ) ?? null

const resolveIssue = (fit: MealFit, hints: readonly MealPlanHint[]): MealIssue | null => {
  const missingSource = findMissingSource(hints)

  if (missingSource) return missingSource
  if (hints.includes("FIXED_AMOUNTS_EXCEED_TARGET")) return "FIXED_AMOUNTS_EXCEED_TARGET"

  const [largest] = [...MEAL_MACRO_KEYS].sort(
    (first, second) => Math.abs(fit.deviation[second]) - Math.abs(fit.deviation[first]),
  )
  const deviation = fit.deviation[largest]

  if (Math.abs(deviation) <= MEAL_MACRO_TOLERANCE) return null

  return deviation < 0 ? MACRO_ISSUES[largest].missing : MACRO_ISSUES[largest].exceeded
}

const resolveGuidance = (fit: MealFit, hints: readonly MealPlanHint[]): MealGuidance | null => {
  if (fit.status === "ON_TARGET") return null
  if (hints.includes("FIXED_AMOUNTS_EXCEED_TARGET")) return "FIXED_AMOUNTS_EXCEED_TARGET"
  if (fit.deviation.calories > MEAL_CALORIE_TOLERANCE) return "EXCEEDED_TARGET"

  return findMissingSource(hints) ?? "MISSING_FOODS"
}

interface EvaluateMealStatusInput {
  target: PlannerNutrients
  totals: PlannerNutrients
  fit: MealFit
  hints: readonly MealPlanHint[]
}

export const evaluateMealStatus = ({ target, totals, fit, hints }: EvaluateMealStatusInput): MealStatus => {
  const calories = evaluateNutrient({
    target: target.calories,
    total: totals.calories,
    deviation: fit.deviation.calories,
    tolerance: MEAL_CALORIE_TOLERANCE,
  })
  const evaluateMacro = (key: MealMacroKey) =>
    evaluateNutrient({
      target: target[key],
      total: totals[key],
      deviation: fit.deviation[key],
      tolerance: MEAL_MACRO_TOLERANCE,
    })
  const macros = {
    proteinsInGrams: evaluateMacro("proteinsInGrams"),
    carbohydratesInGrams: evaluateMacro("carbohydratesInGrams"),
    fatsInGrams: evaluateMacro("fatsInGrams"),
  }
  const issue = fit.status === "ON_TARGET" ? null : resolveIssue(fit, hints)

  return {
    isOnTarget: fit.status === "ON_TARGET" || (calories.status === "ON_TARGET" && issue === null),
    calories,
    macros,
    issue,
    guidance: resolveGuidance(fit, hints),
  }
}
