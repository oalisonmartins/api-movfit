import type { FoodPortion } from "src/modules/food/domain/entities/food-portion.entity"
import type { PlannerFood } from "../../../domain/repositories/types/planner-food.type"
import type { HouseholdPortionOption } from "../../types/household-portion-option.type"
import type { PortionBounds } from "../../types/portion-bounds.type"
import { resolveQuantityStep } from "../portions/resolve-quantity-step.util"

const MIN_TABLESPOONS_OUTSIDE_FATS = 2

const MAX_COMFORTABLE_QUANTITY = 6

const NON_DEFAULT_MEASURE_COST = 0.002
const UNCOMFORTABLE_QUANTITY_COST = 0.004

const BOUNDS_SLACK = 0.25

const resolveMinQuantity = (food: PlannerFood, portion: FoodPortion, step: number) =>
  portion.unit === "TABLESPOON" && food.category !== "FATS_AND_OILS" ? MIN_TABLESPOONS_OUTSIDE_FATS : step

const roundToStep = (value: number, step: number) => Math.round(value / step) * step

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
  if (!Number.isFinite(portion.gramsPerUnit) || portion.gramsPerUnit <= 0) return []

  const step = resolveQuantityStep(portion)
  const minQuantity = resolveMinQuantity(food, portion, step)
  const options: HouseholdPortionOption[] = []

  const maxGrams = bounds.maxGrams * (1 + BOUNDS_SLACK)

  for (let quantity = minQuantity; quantity * portion.gramsPerUnit <= maxGrams + 1e-9; quantity += step) {
    const grams = quantity * portion.gramsPerUnit
    const isPastBounds = grams > bounds.maxGrams + 1e-9

    if (isPastBounds && (quantity - step) * portion.gramsPerUnit >= bounds.maxGrams - 1e-9) break

    if (grams < bounds.minGrams - 1e-9) continue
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
