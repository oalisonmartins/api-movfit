import type { HouseholdPortionOption } from "./list-household-portion-options.util"

export interface HouseholdSearchVariable {
  options: readonly HouseholdPortionOption[]
  nutrientsPerGram: readonly number[]
  continuousGrams: number
  typicalGrams: number
  currentGrams: number | null
}

export interface SearchHouseholdPortionsInput {
  variables: readonly HouseholdSearchVariable[]
  target: readonly number[]
  scales: readonly number[]
  weights: readonly number[]
  minimumOnly: readonly boolean[]
  regularization: number
  stability: number
}

const COMBINATION_BUDGET = 20_000
const MIN_OPTIONS_PER_FOOD = 2
const MAX_OPTIONS_PER_FOOD = 7
const MAX_SEARCHED_FOODS = 14

const resolveOptionsPerFood = (foodCount: number) =>
  Math.max(
    MIN_OPTIONS_PER_FOOD,
    Math.min(MAX_OPTIONS_PER_FOOD, Math.floor(COMBINATION_BUDGET ** (1 / Math.max(foodCount, 1)))),
  )

const pickNearestOptions = (variable: HouseholdSearchVariable, count: number) =>
  [...variable.options]
    .sort(
      (first, second) =>
        Math.abs(first.grams - variable.continuousGrams) - Math.abs(second.grams - variable.continuousGrams),
    )
    .slice(0, count)

const calculateOptionCost = (
  variable: HouseholdSearchVariable,
  option: HouseholdPortionOption,
  { regularization, stability }: Pick<SearchHouseholdPortionsInput, "regularization" | "stability">,
) => {
  const typicalGrams = Math.max(variable.typicalGrams, 1)
  const regularizationCost = regularization * ((option.grams - typicalGrams) / typicalGrams) ** 2
  const stabilityCost =
    variable.currentGrams === null ? 0 : stability * ((option.grams - variable.currentGrams) / typicalGrams) ** 2

  return regularizationCost + stabilityCost + option.unnaturalness
}

export const searchHouseholdPortions = (input: SearchHouseholdPortionsInput): HouseholdPortionOption[] => {
  const { variables, target, scales, weights, minimumOnly } = input

  if (variables.length === 0) return []

  const optionsPerFood = resolveOptionsPerFood(Math.min(variables.length, MAX_SEARCHED_FOODS))
  const candidates = variables.map((variable, position) =>
    pickNearestOptions(variable, position < MAX_SEARCHED_FOODS ? optionsPerFood : 1).map(option => ({
      option,
      cost: calculateOptionCost(variable, option, input),
      nutrients: variable.nutrientsPerGram.map(perGram => perGram * option.grams),
    })),
  )

  const totals = target.map(() => 0)
  const chosen: HouseholdPortionOption[] = new Array(variables.length)
  const best: { cost: number; options: HouseholdPortionOption[] } = {
    cost: Number.POSITIVE_INFINITY,
    options: candidates.map(([first]) => first.option),
  }

  const calculateNutritionCost = () =>
    target.reduce((sum, targetValue, index) => {
      if (minimumOnly[index] && totals[index] >= targetValue) return sum

      return sum + weights[index] * ((totals[index] - targetValue) / scales[index]) ** 2
    }, 0)

  const visit = (position: number, ownCost: number) => {
    if (ownCost >= best.cost) return

    if (position === variables.length) {
      const cost = ownCost + calculateNutritionCost()

      if (cost < best.cost) {
        best.cost = cost
        best.options = [...chosen]
      }

      return
    }

    for (const candidate of candidates[position]) {
      candidate.nutrients.forEach((value, index) => {
        totals[index] += value
      })
      chosen[position] = candidate.option
      visit(position + 1, ownCost + candidate.cost)
      candidate.nutrients.forEach((value, index) => {
        totals[index] -= value
      })
    }
  }

  visit(0, 0)

  return best.options
}
