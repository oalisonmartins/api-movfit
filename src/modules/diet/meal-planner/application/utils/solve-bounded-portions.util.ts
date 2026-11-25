export interface BoundedPortionVariable {
  /** Nutrientes por grama, na mesma ordem de `target`. */
  nutrientsPerGram: readonly number[]
  minGrams: number
  maxGrams: number
  /** Porção habitual: puxa a solução para quantidades realistas quando vários alimentos competem. */
  typicalGrams: number
}

export interface SolveBoundedPortionsInput {
  variables: readonly BoundedPortionVariable[]
  /** Meta de cada nutriente já descontada a parte fixa (alimentos travados, receitas). */
  target: readonly number[]
  /** Escala do erro relativo de cada nutriente; evita dividir por metas muito pequenas. */
  scales: readonly number[]
  weights: readonly number[]
  regularization: number
  /** Nutrientes que são um mínimo (fibra): ficar acima da meta não é erro. Ausente: todos são metas. */
  minimumOnly?: readonly boolean[]
}

const MAX_SWEEPS = 500
const CONVERGENCE_TOLERANCE_IN_GRAMS = 1e-4

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Minimiza Σ wₖ·((Σᵢ aᵢₖ·xᵢ − tₖ)/sₖ)² + λ·Σᵢ ((xᵢ − pᵢ)/pᵢ)² com minᵢ ≤ xᵢ ≤ maxᵢ, em que xᵢ são os gramas de cada
 * alimento, aᵢₖ os nutrientes por grama, tₖ a meta, sₖ a escala, wₖ o peso e pᵢ a porção habitual. Nos nutrientes
 * marcados em `minimumOnly`, o termo só conta abaixo da meta (continua convexo).
 *
 * É um problema quadrático convexo com limites por variável, resolvido por descida coordenada: cada passo minimiza
 * exatamente em uma variável e corta no limite. Converge para o ótimo e, com poucos alimentos por refeição, em
 * microssegundos, sem biblioteca externa.
 */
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
