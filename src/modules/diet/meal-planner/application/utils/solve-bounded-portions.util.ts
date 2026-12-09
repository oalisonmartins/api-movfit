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

const MAX_SWEEPS = 500
const CONVERGENCE_TOLERANCE_IN_GRAMS = 1e-4

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const solveBoundedPortions = ({
  variables,
  target,
  scales,
  weights,
  regularization,
  minimumOnly = [],
}: SolveBoundedPortionsInput): number[] => {
  const grams = variables.map(variable => clamp(variable.typicalGrams, variable.minGrams, variable.maxGrams))
  const totals = target.map((_, nutrientIndex) =>
    variables.reduce((sum, variable, index) => sum + variable.nutrientsPerGram[nutrientIndex] * grams[index], 0),
  )

  for (let sweep = 0; sweep < MAX_SWEEPS; sweep++) {
    let largestChange = 0

    variables.forEach((variable, index) => {
      let gradient = 0
      let curvature = 0

      target.forEach((targetValue, nutrientIndex) => {
        if (minimumOnly[nutrientIndex] && totals[nutrientIndex] >= targetValue) return

        const coefficient = variable.nutrientsPerGram[nutrientIndex] / scales[nutrientIndex]
        const residual = (totals[nutrientIndex] - targetValue) / scales[nutrientIndex]

        gradient += 2 * weights[nutrientIndex] * coefficient * residual
        curvature += 2 * weights[nutrientIndex] * coefficient * coefficient
      })

      const typicalGrams = Math.max(variable.typicalGrams, 1)
      gradient += (2 * regularization * (grams[index] - typicalGrams)) / (typicalGrams * typicalGrams)
      curvature += (2 * regularization) / (typicalGrams * typicalGrams)

      if (curvature <= 0) return

      const nextGrams = clamp(grams[index] - gradient / curvature, variable.minGrams, variable.maxGrams)
      const change = nextGrams - grams[index]

      if (change === 0) return

      target.forEach((_, nutrientIndex) => {
        totals[nutrientIndex] += variable.nutrientsPerGram[nutrientIndex] * change
      })
      grams[index] = nextGrams
      largestChange = Math.max(largestChange, Math.abs(change))
    })

    if (largestChange < CONVERGENCE_TOLERANCE_IN_GRAMS) break
  }

  return grams
}
