import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { WeightChangePace } from "src/modules/profile/domain/enums/weight-change-pace.enum"

/** Variação semanal como fração do peso corporal (negativa = perda). */
const RATE_BY_PACE: Record<"LOSE_FAT" | "GAIN_MUSCLE", Record<WeightChangePace, number>> = {
  LOSE_FAT: { SLOW: -0.005, MODERATE: -0.0075, FAST: -0.01 },
  GAIN_MUSCLE: { SLOW: 0.0025, MODERATE: 0.0035, FAST: 0.005 },
}

const RECOMPOSITION_RATE = -0.0025
const DEFAULT_PACE: WeightChangePace = "MODERATE"
const MINOR_PACE: WeightChangePace = "SLOW"

interface ResolveExpectedWeeklyWeightChangeInput {
  goal: Goal
  weightInKg: number
  pace: WeightChangePace | null
  targetWeightInKg: number | null
  weeksUntilTargetDate: number | null
  isMinor: boolean
}

/**
 * Variação de peso esperada por semana (kg). Com meta de peso e data, o ritmo sai delas, limitado entre o ritmo
 * lento e o rápido do objetivo; sem elas, usa o ritmo escolhido (padrão moderado; menores de idade, sempre lento).
 */
export const resolveExpectedWeeklyWeightChange = ({
  goal,
  weightInKg,
  pace,
  targetWeightInKg,
  weeksUntilTargetDate,
  isMinor,
}: ResolveExpectedWeeklyWeightChangeInput): number => {
  if (goal === "MAINTENANCE") return 0

  if (goal === "RECOMPOSITION") return RECOMPOSITION_RATE * weightInKg

  const rates = RATE_BY_PACE[goal]

  if (isMinor) return rates[MINOR_PACE] * weightInKg

  const paceRate = rates[pace ?? DEFAULT_PACE] * weightInKg

  if (targetWeightInKg === null || weeksUntilTargetDate === null || weeksUntilTargetDate <= 0) {
    return paceRate
  }

  const requiredRate = (targetWeightInKg - weightInKg) / weeksUntilTargetDate
  const isSameDirection = Math.sign(requiredRate) === Math.sign(rates.SLOW)

  if (!isSameDirection) {
    return paceRate
  }

  const slowestRate = Math.abs(rates.SLOW * weightInKg)
  const fastestRate = Math.abs(rates.FAST * weightInKg)
  const clampedMagnitude = Math.min(Math.max(Math.abs(requiredRate), slowestRate), fastestRate)

  return Math.sign(requiredRate) * clampedMagnitude
}
