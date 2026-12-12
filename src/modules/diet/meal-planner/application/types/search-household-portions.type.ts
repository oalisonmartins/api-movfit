import type { HouseholdPortionOption } from "./household-portion-option.type"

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
