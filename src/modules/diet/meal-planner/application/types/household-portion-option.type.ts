import type { HouseholdUnit } from "src/modules/food/domain/enums/household-unit.enum"

export interface HouseholdMeasure {
  unit: HouseholdUnit
  quantity: number
  gramsPerUnit: number
}

export interface HouseholdPortionOption {
  grams: number
  householdMeasure: HouseholdMeasure | null
  unnaturalness: number
}
