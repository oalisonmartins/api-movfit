import type { HouseholdPortionOption } from "./list-household-portion-options.util"

export interface HouseholdSearchVariable {
  /** Porções reais do alimento (`listHouseholdPortionOptions`). */
  options: readonly HouseholdPortionOption[]
  /** Nutrientes por grama, na ordem de `target`. */
  nutrientsPerGram: readonly number[]
  /** Quantidade ótima sem arredondar (solução contínua): centro da busca. */
  continuousGrams: number
  /** Porção habitual do grupo, usada na regularização. */
  typicalGrams: number
  /** Quantidade que a pessoa está vendo na tela; `null` quando o alimento acabou de entrar. */
  currentGrams: number | null
}

export interface SearchHouseholdPortionsInput {
  variables: readonly HouseholdSearchVariable[]
  /** Meta de cada nutriente já descontada a parte fixa (alimentos travados, receitas). */
  target: readonly number[]
  scales: readonly number[]
  weights: readonly number[]
  minimumOnly: readonly boolean[]
  regularization: number
  stability: number
}

/** Quantas combinações a busca exata examina por refeição; o raio em torno da solução contínua se ajusta a isso. */
const COMBINATION_BUDGET = 20_000
const MIN_OPTIONS_PER_FOOD = 2
const MAX_OPTIONS_PER_FOOD = 7

const resolveOptionsPerFood = (foodCount: number) =>
  Math.max(
    MIN_OPTIONS_PER_FOOD,
    Math.min(MAX_OPTIONS_PER_FOOD, Math.floor(COMBINATION_BUDGET ** (1 / Math.max(foodCount, 1)))),
  )

/** As porções mais próximas da quantidade contínua, mantendo a ordem de proximidade. */
const pickNearestOptions = (variable: HouseholdSearchVariable, count: number) =>
  [...variable.options]
    .sort(
      (first, second) =>
        Math.abs(first.grams - variable.continuousGrams) - Math.abs(second.grams - variable.continuousGrams),
    )
    .slice(0, count)

/** Custo próprio da porção, independente das outras: regularização, naturalidade e estabilidade. */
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

/**
 * Escolhe as porções reais (medidas caseiras servíveis) da refeição. Em vez de arredondar cada alimento depois do
 * otimizador contínuo, testa as combinações de porções reais em volta da solução contínua e fica com a de menor custo:
 * erro ponderado em relação à meta (fibra só conta abaixo) + regularização para a porção habitual + naturalidade da
 * medida + estabilidade (não mexer muito no que a pessoa já está vendo). Como só porções reais entram, "meio filé" ou
 * "1 colher de sopa de arroz" não podem sair; como a busca é exaustiva dentro do raio, o arredondamento de um alimento
 * é compensado pelos outros da melhor forma possível.
 */
export const searchHouseholdPortions = (input: SearchHouseholdPortionsInput): HouseholdPortionOption[] => {
  const { variables, target, scales, weights, minimumOnly } = input

  if (variables.length === 0) return []

  const optionsPerFood = resolveOptionsPerFood(variables.length)
  const candidates = variables.map(variable =>
    pickNearestOptions(variable, optionsPerFood).map(option => ({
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
    // Poda segura: o custo nutricional nunca é negativo, então este ramo não pode mais vencer.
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
