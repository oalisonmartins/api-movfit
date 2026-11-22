import type { FoodPortion } from "src/modules/food/domain/entities/food-portion.entity"
import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"

export interface HouseholdMeasure {
  unit: HouseholdUnit
  quantity: number
  gramsPerUnit: number
}

export interface RoundedPortion {
  grams: number
  householdMeasure: HouseholdMeasure | null
}

/** Menor fração servível de cada medida (ex.: meia concha, meio filé, uma colher de sopa). */
const QUANTITY_STEP_BY_UNIT: Record<HouseholdUnit, number> = {
  UNIT: 1,
  SLICE: 1,
  FILLET: 0.5,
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

/** Erro relativo a partir do qual a medida caseira deixa de representar a quantidade e o app mostra só gramas. */
const MAX_HOUSEHOLD_ROUNDING_ERROR = 0.5

/** Diferença tolerada para preferir a medida padrão (ou uma com menos unidades) a outra um pouco mais exata. */
const PORTION_CHOICE_TOLERANCE = 0.2

/** Acima disso, "10 colheres de sopa" vira "5 e meia colheres de servir" se a outra medida for tão exata quanto. */
const MAX_COMFORTABLE_QUANTITY = 6

const resolveQuantityStep = (portion: FoodPortion) =>
  HALF_STEP_UNITS.has(portion.unit) && portion.gramsPerUnit >= LARGE_UNIT_IN_GRAMS
    ? 0.5
    : QUANTITY_STEP_BY_UNIT[portion.unit]

const roundToStep = (value: number, step: number) => Math.max(step, Math.round(value / step) * step)

/** Sem medida caseira, arredonda os gramas para valores fáceis de servir. */
const roundGrams = (grams: number, food: PlannerFood): number => {
  const step = food.category === "FATS_AND_OILS" ? 1 : grams < 50 ? 5 : 10

  return roundToStep(grams, step)
}

/**
 * Converte a quantidade ótima em gramas na medida caseira mais próxima (preferindo a padrão do alimento) e devolve os
 * gramas equivalentes à medida arredondada.
 */
export const roundToHouseholdPortion = (grams: number, food: PlannerFood): RoundedPortion => {
  const candidates = food.portions.map(portion => {
    const quantity = roundToStep(grams / portion.gramsPerUnit, resolveQuantityStep(portion))
    const roundedGrams = quantity * portion.gramsPerUnit

    return { portion, quantity, roundedGrams, error: Math.abs(roundedGrams - grams) }
  })

  if (candidates.length === 0) return { grams: roundGrams(grams, food), householdMeasure: null }

  const smallestError = Math.min(...candidates.map(candidate => candidate.error))
  const tolerance = smallestError + PORTION_CHOICE_TOLERANCE * grams
  const acceptable = candidates.filter(candidate => candidate.error <= tolerance)
  const chosen =
    acceptable.find(candidate => candidate.portion.isDefault && candidate.quantity <= MAX_COMFORTABLE_QUANTITY) ??
    acceptable.reduce<(typeof acceptable)[number] | undefined>(
      (best, candidate) => (!best || candidate.quantity < best.quantity ? candidate : best),
      undefined,
    )

  if (!chosen || chosen.error > MAX_HOUSEHOLD_ROUNDING_ERROR * grams) {
    return { grams: roundGrams(grams, food), householdMeasure: null }
  }

  return {
    grams: chosen.roundedGrams,
    householdMeasure: {
      unit: chosen.portion.unit,
      quantity: chosen.quantity,
      gramsPerUnit: chosen.portion.gramsPerUnit,
    },
  }
}
