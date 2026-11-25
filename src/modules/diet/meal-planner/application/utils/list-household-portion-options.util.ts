import type { FoodPortion } from "src/modules/food/domain/entities/food-portion.entity"
import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import type { PortionBounds } from "./resolve-portion-bounds.util"

export interface HouseholdMeasure {
  unit: HouseholdUnit
  quantity: number
  gramsPerUnit: number
}

/** Uma forma real de servir o alimento: "2 conchas", "1 filé" ou, sem medida caseira, gramas redondos. */
export interface HouseholdPortionOption {
  grams: number
  householdMeasure: HouseholdMeasure | null
  /** Custo de servir assim em vez do jeito mais comum (medida não padrão, muitas unidades). */
  unnaturalness: number
}

/**
 * Menor fração servível de cada medida. Filé e bife são inteiros: ninguém se serve de meio filé. Concha, colher de
 * servir, xícara e copo aceitam meia medida, que é como as pessoas descrevem o que comem.
 */
const QUANTITY_STEP_BY_UNIT: Record<HouseholdUnit, number> = {
  UNIT: 1,
  SLICE: 1,
  FILLET: 1,
  TABLESPOON: 1,
  TEASPOON: 0.5,
  SERVING_SPOON: 0.5,
  LADLE: 0.5,
  CUP: 0.5,
  GLASS: 0.5,
  SERVING: 0.5,
}

/** Unidades grandes (uma fatia de melancia, uma fruta grande) aceitam meia medida. */
const LARGE_UNIT_IN_GRAMS = 100
const HALF_STEP_UNITS: ReadonlySet<HouseholdUnit> = new Set(["UNIT", "SLICE"])

/** "1 colher de sopa" de arroz não é uma porção de refeição; de azeite, é. */
const MIN_TABLESPOONS_OUTSIDE_FATS = 2

/** Acima disso, "10 colheres de sopa" é pior que "4 colheres de servir". */
const MAX_COMFORTABLE_QUANTITY = 6

/** Medida não padrão e quantidade grande pesam pouco: só desempatam porções nutricionalmente parecidas. */
const NON_DEFAULT_MEASURE_COST = 0.002
const UNCOMFORTABLE_QUANTITY_COST = 0.004

/** Folga para aceitar a medida mais próxima quando nenhuma quantidade cai dentro da faixa do grupo. */
const BOUNDS_SLACK = 0.25

export const resolveQuantityStep = (portion: FoodPortion): number =>
  HALF_STEP_UNITS.has(portion.unit) && portion.gramsPerUnit >= LARGE_UNIT_IN_GRAMS
    ? 0.5
    : QUANTITY_STEP_BY_UNIT[portion.unit]

const resolveMinQuantity = (food: PlannerFood, portion: FoodPortion, step: number) =>
  portion.unit === "TABLESPOON" && food.category !== "FATS_AND_OILS" ? MIN_TABLESPOONS_OUTSIDE_FATS : step

const roundToStep = (value: number, step: number) => Math.round(value / step) * step

/** Sem medida caseira, gramas fáceis de servir: de 1 em 1 para óleos, de 5 em 5 até 50 g e de 10 em 10 acima. */
const listGramOptions = (food: PlannerFood, bounds: PortionBounds): HouseholdPortionOption[] => {
  const options: HouseholdPortionOption[] = []
  let grams = Math.max(1, roundToStep(bounds.minGrams, food.category === "FATS_AND_OILS" ? 1 : 5))

  while (grams <= bounds.maxGrams) {
    options.push({ grams, householdMeasure: null, unnaturalness: 0 })
    grams += food.category === "FATS_AND_OILS" ? 1 : grams < 50 ? 5 : 10
  }

  if (options.length > 0) return options

  return [{ grams: Math.round(bounds.typicalGrams), householdMeasure: null, unnaturalness: 0 }]
}

const listMeasureOptions = (
  food: PlannerFood,
  portion: FoodPortion,
  bounds: PortionBounds,
): HouseholdPortionOption[] => {
  const step = resolveQuantityStep(portion)
  const minQuantity = resolveMinQuantity(food, portion, step)
  const options: HouseholdPortionOption[] = []

  // Medidas grossas (filé, unidade) podem passar do teto do grupo em uma unidade, se ficarem a até 25% dele: sem meio
  // filé, quem precisa de 260 g de frango fica com 3 filés pequenos, e não preso em 2.
  const maxGrams = bounds.maxGrams * (1 + BOUNDS_SLACK)

  for (let quantity = minQuantity; quantity * portion.gramsPerUnit <= maxGrams + 1e-9; quantity += step) {
    const grams = quantity * portion.gramsPerUnit
    const isPastBounds = grams > bounds.maxGrams + 1e-9

    if (isPastBounds && (quantity - step) * portion.gramsPerUnit >= bounds.maxGrams - 1e-9) break

    if (grams < bounds.minGrams - 1e-9) continue
    // Medida alternativa só em quantidade confortável: "9 colheres de sopa de feijão" não é como se descreve um prato.
    if (!portion.isDefault && quantity > MAX_COMFORTABLE_QUANTITY) break

    options.push({
      grams,
      householdMeasure: { unit: portion.unit, quantity, gramsPerUnit: portion.gramsPerUnit },
      unnaturalness:
        (portion.isDefault ? 0 : NON_DEFAULT_MEASURE_COST) +
        (quantity > MAX_COMFORTABLE_QUANTITY ? UNCOMFORTABLE_QUANTITY_COST : 0),
    })
  }

  return options
}

/**
 * Todas as porções reais de um alimento dentro da faixa realista do grupo: cada medida caseira em passos servíveis
 * (meia concha sim, meio filé não) e, sem medida caseira, gramas redondos. Medidas que não cabem na faixa (um filé de
 * 300 g num grupo de até 250 g) entram só como a quantidade mínima, se ficarem a até 25% do limite.
 */
export const listHouseholdPortionOptions = (food: PlannerFood, bounds: PortionBounds): HouseholdPortionOption[] => {
  if (food.portions.length === 0) return listGramOptions(food, bounds)

  const options = food.portions.flatMap(portion => listMeasureOptions(food, portion, bounds))

  if (options.length > 0) return options

  const fallback = food.portions
    .map(portion => {
      const step = resolveQuantityStep(portion)
      const quantity = resolveMinQuantity(food, portion, step)

      return { portion, quantity, grams: quantity * portion.gramsPerUnit }
    })
    .filter(
      ({ grams }) => grams <= bounds.maxGrams * (1 + BOUNDS_SLACK) && grams >= bounds.minGrams * (1 - BOUNDS_SLACK),
    )
    .map(({ portion, quantity, grams }) => ({
      grams,
      householdMeasure: { unit: portion.unit, quantity, gramsPerUnit: portion.gramsPerUnit },
      unnaturalness: portion.isDefault ? 0 : NON_DEFAULT_MEASURE_COST,
    }))

  return fallback.length > 0 ? fallback : listGramOptions(food, bounds)
}
