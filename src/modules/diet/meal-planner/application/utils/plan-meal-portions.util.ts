import type {
  MealPlanFoodInput,
  PlanMealPortionsInput,
  PlannedMealFood,
  PlannedMealPortions,
} from "../types/meal-portion-plan.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { detectMealHints } from "./detect-meal-hints.util"
import { calculateNutrientScales, evaluateMealFit } from "./evaluate-meal-fit.util"
import {
  calculatePlannerFoodNutrients,
  getNutrientsPerGram,
  MINIMUM_ONLY_NUTRIENTS,
  PLANNER_NUTRIENT_KEYS,
  subtractNutrients,
  sumNutrients,
  toNutrientVector,
} from "./planner-nutrient-vector.util"
import { resolvePortionBounds } from "./resolve-portion-bounds.util"
import { resolveSolverWeights } from "./resolve-solver-weights.util"
import { type RoundedPortion, roundToHouseholdPortion } from "./round-to-household-portion.util"
import { solveBoundedPortions } from "./solve-bounded-portions.util"

/** Quanto o otimizador puxa cada alimento para a porção habitual em vez de concentrar tudo em um só. */
const PORTION_REGULARIZATION = 0.05

interface FreeFood {
  input: MealPlanFoodInput
  index: number
}

interface SolveFreeFoodsInput {
  freeFoods: readonly FreeFood[]
  target: PlannerNutrients
  fixedNutrients: PlannerNutrients
  scales: readonly number[]
  weights: readonly number[]
}

const solveFreeFoods = ({ freeFoods, target, fixedNutrients, scales, weights }: SolveFreeFoodsInput): number[] =>
  solveBoundedPortions({
    variables: freeFoods.map(({ input }) => ({
      nutrientsPerGram: getNutrientsPerGram(input.food),
      ...resolvePortionBounds(input.food),
    })),
    target: toNutrientVector(subtractNutrients(target, fixedNutrients)),
    scales,
    weights,
    regularization: PORTION_REGULARIZATION,
    minimumOnly: MINIMUM_ONLY_NUTRIENTS,
  })

/** Erro ponderado da refeição em relação à meta, no mesmo critério do otimizador (sem a regularização). */
const calculateMealError = (
  totals: PlannerNutrients,
  target: PlannerNutrients,
  scales: readonly number[],
  weights: readonly number[],
) =>
  PLANNER_NUTRIENT_KEYS.reduce((sum, key, index) => {
    if (MINIMUM_ONLY_NUTRIENTS[index] && totals[key] >= target[key]) return sum

    return sum + weights[index] * ((totals[key] - target[key]) / scales[index]) ** 2
  }, 0)

/** Granularidade da medida caseira em relação à quantidade: quanto maior, mais o arredondamento mexe na refeição. */
const calculateRoundingCoarseness = (food: FreeFood, grams: number) => {
  const smallestPortion = Math.min(...food.input.food.portions.map(portion => portion.gramsPerUnit))

  return smallestPortion / Math.max(grams, 1)
}

/**
 * Calcula as quantidades de uma refeição para chegar o mais perto possível da meta:
 *
 * 1. Resolve as quantidades contínuas (em gramas) de todos os alimentos não travados, dentro de porções realistas. Se
 *    falta uma fonte de proteína ou de carboidrato, os demais não compensam (`resolveSolverWeights`).
 * 2. Arredonda para medidas caseiras um alimento por vez, do que tem a medida mais "grossa" (ovo, filé, pote) para o
 *    mais fino, e reotimiza os que faltam a cada passo para compensar o arredondamento.
 * 3. Arredonda os gramas dos alimentos sem medida caseira e avalia o resultado.
 */
export const planMealPortions = ({
  target,
  foods,
  fixedNutrients,
  weights,
}: PlanMealPortionsInput): PlannedMealPortions => {
  const scales = calculateNutrientScales(target)
  const solverWeights = resolveSolverWeights({ foods: foods.map(({ food }) => food), target, fixedNutrients, weights })
  const resolved = new Map<number, RoundedPortion>()

  const lockedNutrients = foods.flatMap(({ food, lockedGrams }) =>
    lockedGrams === null ? [] : [calculatePlannerFoodNutrients(food, lockedGrams)],
  )
  let currentFixed = sumNutrients([fixedNutrients, ...lockedNutrients])
  let freeFoods: FreeFood[] = foods.flatMap((input, index) => (input.lockedGrams === null ? [{ input, index }] : []))

  const fixFood = (food: FreeFood, rounded: RoundedPortion) => {
    resolved.set(food.index, rounded)
    currentFixed = sumNutrients([currentFixed, calculatePlannerFoodNutrients(food.input.food, rounded.grams)])
    freeFoods = freeFoods.filter(candidate => candidate.index !== food.index)
  }

  while (freeFoods.length > 0) {
    const grams = solveFreeFoods({ freeFoods, target, fixedNutrients: currentFixed, scales, weights: solverWeights })
    const withPortions = freeFoods
      .map((food, position) => ({ food, grams: grams[position] }))
      .filter(({ food }) => food.input.food.portions.length > 0)

    if (withPortions.length === 0) {
      freeFoods.forEach((food, position) => {
        resolved.set(food.index, roundToHouseholdPortion(grams[position], food.input.food))
      })
      break
    }

    const coarsest = withPortions.reduce((current, candidate) =>
      calculateRoundingCoarseness(candidate.food, candidate.grams) >
      calculateRoundingCoarseness(current.food, current.grams)
        ? candidate
        : current,
    )

    fixFood(coarsest.food, roundToHouseholdPortion(coarsest.grams, coarsest.food.input.food))
  }

  const plannedFoods: PlannedMealFood[] = foods.map(({ food, lockedGrams }, index) => {
    const rounded = resolved.get(index)
    const grams = lockedGrams ?? rounded?.grams ?? 0

    return {
      food,
      grams,
      isLocked: lockedGrams !== null,
      householdMeasure: lockedGrams === null ? (rounded?.householdMeasure ?? null) : null,
      nutrients: calculatePlannerFoodNutrients(food, grams),
    }
  })

  const totals = sumNutrients([fixedNutrients, ...plannedFoods.map(plannedFood => plannedFood.nutrients)])
  const fit = evaluateMealFit(totals, target)
  const hints = detectMealHints({
    foods: foods.map(({ food }) => food),
    hasFixedItems: fixedNutrients.calories > 0,
    target,
    fixedNutrients: sumNutrients([fixedNutrients, ...lockedNutrients]),
    fit,
  })

  return { foods: plannedFoods, totals, fit, hints, error: calculateMealError(totals, target, scales, weights) }
}
