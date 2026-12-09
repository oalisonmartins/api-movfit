import type { FoodPortionSource } from "../enums/food-portion-source.enum"
import type { HouseholdUnit } from "../enums/household-unit.enum"

export class FoodPortion {
  unit!: HouseholdUnit
  gramsPerUnit!: number
  isDefault!: boolean
  source!: FoodPortionSource
}
