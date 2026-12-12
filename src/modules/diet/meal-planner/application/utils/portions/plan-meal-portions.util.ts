import { MINIMUM_ONLY_NUTRIENTS, PLANNER_NUTRIENT_KEYS } from "../../constants/planner-nutrients.constant"
import type {
  MealPlanFoodInput,
  PlanMealPortionsInput,
  PlannedMealFood,
  PlannedMealPortions,
} from "../../types/meal-portion-plan.type"
import type { PlannerNutrients } from "../../types/planner-nutrients.type"
import { detectMealHints } from "../evaluation/detect-meal-hints.util"
import { evaluateMealFit } from "../evaluation/evaluate-meal-fit.util"
import { listHouseholdPortionOptions } from "../household/list-household-portion-options.util"
import { searchHouseholdPortions } from "../household/search-household-portions.util"
import { calculateNutrientScales } from "../nutrients/calculate-nutrient-scales.util"
import { calculatePlannerFoodNutrients } from "../nutrients/calculate-planner-food-nutrients.util"
import { getNutrientsPerGram } from "../nutrients/get-nutrients-per-gram.util"
import { subtractNutrients } from "../nutrients/subtract-nutrients.util"
import { sumNutrients } from "../nutrients/sum-nutrients.util"
import { toNutrientVector } from "../nutrients/to-nutrient-vector.util"
import { resolvePortionBounds } from "./resolve-portion-bounds.util"
import { resolveSolverWeights } from "./resolve-solver-weights.util"
import { solveBoundedPortions } from "./solve-bounded-portions.util"

const PORTION_REGULARIZATION = 0.05

const SEARCH_REGULARIZATION = 0.01

const PORTION_STABILITY = 0.03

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

export const planMealPortions = ({
  target,
  foods,
  fixedNutrients,
  weights,
}: PlanMealPortionsInput): PlannedMealPortions => {
  const scales = calculateNutrientScales(target)
  const solverWeights = resolveSolverWeights({ foods: foods.map(({ food }) => food), target, fixedNutrients, weights })

  const lockedNutrients = foods.flatMap(({ food, lockedGrams }) =>
    lockedGrams === null ? [] : [calculatePlannerFoodNutrients(food, lockedGrams)],
  )
  const fixedTotals = sumNutrients([fixedNutrients, ...lockedNutrients])
  const freeFoods: FreeFood[] = foods.flatMap((input, index) => (input.lockedGrams === null ? [{ input, index }] : []))

  const continuousGrams = solveFreeFoods({
    freeFoods,
    target,
    fixedNutrients: fixedTotals,
    scales,
    weights: solverWeights,
  })
  const chosenOptions = searchHouseholdPortions({
    variables: freeFoods.map(({ input }, position) => {
      const bounds = resolvePortionBounds(input.food)

      return {
        options: listHouseholdPortionOptions(input.food, bounds),
        nutrientsPerGram: getNutrientsPerGram(input.food),
        continuousGrams: continuousGrams[position],
        typicalGrams: bounds.typicalGrams,
        currentGrams: input.currentGrams ?? null,
      }
    }),
    target: toNutrientVector(subtractNutrients(target, fixedTotals)),
    scales,
    weights: solverWeights,
    minimumOnly: MINIMUM_ONLY_NUTRIENTS,
    regularization: SEARCH_REGULARIZATION,
    stability: PORTION_STABILITY,
  })
  const resolved = new Map(freeFoods.map(({ index }, position) => [index, chosenOptions[position]]))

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
