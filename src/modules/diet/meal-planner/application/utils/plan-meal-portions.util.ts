import type {
  MealPlanFoodInput,
  PlanMealPortionsInput,
  PlannedMealFood,
  PlannedMealPortions,
} from "../types/meal-portion-plan.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { detectMealHints } from "./detect-meal-hints.util"
import { calculateNutrientScales, evaluateMealFit } from "./evaluate-meal-fit.util"
import { listHouseholdPortionOptions } from "./list-household-portion-options.util"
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
import { searchHouseholdPortions } from "./search-household-portions.util"
import { solveBoundedPortions } from "./solve-bounded-portions.util"

/** Quanto o otimizador puxa cada alimento para a porção habitual em vez de concentrar tudo em um só. */
const PORTION_REGULARIZATION = 0.05

/**
 * Na busca por porções reais, a regularização só desempata: a solução contínua já distribuiu a refeição entre os
 * alimentos, e a busca, que parte dela, precisa priorizar a meta. Com o peso cheio, uma colher a mais de arroz num
 * prato grande custava mais que deixar as calorias 15% abaixo.
 */
const SEARCH_REGULARIZATION = 0.01

/**
 * Quanto custa mudar a quantidade que a pessoa já está vendo (por porção habitual, ao quadrado). Sem isso, adicionar
 * um ovo podia fazer o feijão cair de 2 ½ para ½ concha.
 */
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

/**
 * Calcula as quantidades de uma refeição para chegar o mais perto possível da meta, só com porções reais:
 *
 * 1. Resolve as quantidades contínuas (em gramas) dos alimentos não travados, dentro de porções realistas. Se falta
 *    uma fonte de proteína ou de carboidrato, os demais não compensam (`resolveSolverWeights`).
 * 2. Em volta dessa solução, testa as combinações de medidas caseiras servíveis (`listHouseholdPortionOptions`) e fica
 *    com a melhor (`searchHouseholdPortions`): o arredondamento de um alimento é compensado pelos outros, e quem já
 *    está na tela muda o mínimo necessário.
 */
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
