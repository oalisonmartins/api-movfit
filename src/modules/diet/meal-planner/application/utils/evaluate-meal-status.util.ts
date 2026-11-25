import type { MealGuidance } from "../../domain/enums/meal-guidance.enum"
import type { MealIssue } from "../../domain/enums/meal-issue.enum"
import type { MealPlanHint } from "../../domain/enums/meal-plan-hint.enum"
import type { NutrientStatus } from "../../domain/enums/nutrient-status.enum"
import type { MealFit } from "../types/meal-portion-plan.type"
import {
  type DayStatus,
  MEAL_MACRO_KEYS,
  type MealMacroKey,
  type MealStatus,
  type NutrientEvaluation,
} from "../types/meal-status.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"

/** Desvio de calorias tolerado em uma refeição (o mesmo do status `ON_TARGET`). */
const MEAL_CALORIE_TOLERANCE = 0.07
/** Desvio tolerado em cada macro de uma refeição. */
const MEAL_MACRO_TOLERANCE = 0.1
/** No dia, as calorias só "faltam" ou "passam" acima de 10% da meta. */
const DAY_CALORIE_TOLERANCE = 0.1
/** No dia, um macro falta ou passa a partir de meio grama (o que aparece arredondado como 1 g). */
const DAY_MACRO_TOLERANCE_IN_GRAMS = 0.5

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

interface EvaluateNutrientInput {
  target: number
  total: number
  /** Desvio na mesma medida da tolerância (fração da meta na refeição; gramas nos macros do dia). */
  deviation: number
  tolerance: number
}

const resolveStatus = (deviation: number, tolerance: number): NutrientStatus => {
  if (Math.abs(deviation) <= tolerance) return "ON_TARGET"

  return deviation < 0 ? "MISSING" : "EXCEEDED"
}

const evaluateNutrient = ({ target, total, deviation, tolerance }: EvaluateNutrientInput): NutrientEvaluation => ({
  target,
  total,
  remaining: target - total,
  status: resolveStatus(deviation, tolerance),
  progress: target > 0 ? Math.min(total / target, 1) : 0,
})

const findMissingSource = (hints: readonly MealPlanHint[]) =>
  hints.find((hint): hint is "MISSING_PROTEIN_SOURCE" | "MISSING_CARBOHYDRATE_SOURCE" | "MISSING_FAT_SOURCE" =>
    MISSING_SOURCE_HINTS.has(hint),
  ) ?? null

/** O macro mais longe da meta explica a refeição, salvo se falta uma fonte ou se o que foi fixado já passa dela. */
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

/**
 * Situação da refeição pronta para o app mostrar: calorias e cada macro (na meta, falta ou passou, quanto e o
 * progresso), o principal problema e a orientação do que fazer. As regras ficam aqui para o app só traduzir os códigos.
 */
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

interface EvaluateDayStatusInput {
  dailyTarget: PlannerNutrients
  totals: PlannerNutrients
}

/** Situação do dia: calorias com 10% de tolerância e, em cada macro, quantos gramas faltam ou passaram. */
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
