export interface BoundedPortionVariable {
  nutrientsPerGram: readonly number[]
  minGrams: number
  maxGrams: number
  typicalGrams: number
}

export interface SolveBoundedPortionsInput {
  variables: readonly BoundedPortionVariable[]
  target: readonly number[]
  scales: readonly number[]
  weights: readonly number[]
  regularization: number
  minimumOnly?: readonly boolean[]
}
