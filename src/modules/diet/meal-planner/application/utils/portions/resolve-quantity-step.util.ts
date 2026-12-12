import type { FoodPortion } from "src/modules/food/domain/entities/food-portion.entity"
import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"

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

const LARGE_UNIT_IN_GRAMS = 100
const HALF_STEP_UNITS: ReadonlySet<HouseholdUnit> = new Set(["UNIT", "SLICE"])

export const resolveQuantityStep = (portion: FoodPortion): number =>
  HALF_STEP_UNITS.has(portion.unit) && portion.gramsPerUnit >= LARGE_UNIT_IN_GRAMS
    ? 0.5
    : QUANTITY_STEP_BY_UNIT[portion.unit]
