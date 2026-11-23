import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import type { SweatLevel } from "src/modules/profile/domain/enums/sweat-level.enum"
import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"
import { calculateReferenceBodyWeight } from "src/shared/utils/calculate-reference-body-weight.util"
import type { CalculateHydrationGoalInput, HydrationGoalBreakdown } from "../types/hydration-goal.type"

/** Água total por kg; cerca de 20% vem dos alimentos, então a meta de bebidas é 80% disso. */
const TOTAL_WATER_IN_ML_PER_KG = { adult: 35, olderAdult: 30 }
const BEVERAGES_SHARE = 0.8
const OLDER_ADULT_AGE = 55

/** Mínimo de bebidas: referências de água total da EFSA × 80%. Adultos valem a partir dos 14 anos. */
const MIN_BEVERAGES_IN_ML: Record<"adult" | "child", Record<BiologicalSex, number>> = {
  adult: { MALE: 2000, FEMALE: 1600 },
  child: { MALE: 1680, FEMALE: 1520 },
}
const ADULT_REFERENCE_AGE = 14
const MAX_BASE_GOAL_IN_ML = 3500

const SWEAT_RATE_IN_ML_PER_HOUR: Record<SweatLevel, number> = { LOW: 400, MEDIUM: 600, HIGH: 900 }
const DEFAULT_SWEAT_LEVEL: SweatLevel = "MEDIUM"
const TRAINING_STYLE_FACTOR: Record<TrainingStyle, number> = { STRENGTH: 1, MIXED: 1.1, CARDIO: 1.25 }

/** Acréscimos da EFSA na gestação e na lactação. */
const REPRODUCTIVE_EXTRA_IN_ML = { NONE: 0, PREGNANT: 300, LACTATING: 700 }

const ROUNDING_IN_ML = 10

const roundMilliliters = (value: number): number => Math.round(value / ROUNDING_IN_ML) * ROUNDING_IN_ML

/**
 * Meta diária de bebidas (ml): base pelo peso de referência (com mínimo da EFSA e teto), treino só no dia de treino
 * (pela duração, pelo quanto a pessoa sua e pelo estilo), gestação/lactação e clima. Com restrição de líquidos
 * prescrita, a meta é a restrição, sem nenhum acréscimo.
 */
export const calculateHydrationGoal = (input: CalculateHydrationGoalInput): HydrationGoalBreakdown => {
  if (input.fluidRestrictionInMl !== null) {
    return {
      dailyGoalInMl: input.fluidRestrictionInMl,
      baseGoalInMl: input.fluidRestrictionInMl,
      trainingAdjustmentInMl: 0,
      reproductiveAdjustmentInMl: 0,
      climateAdjustmentInMl: 0,
    }
  }

  const referenceWeightInKg = calculateReferenceBodyWeight({
    weightInKg: input.weightInKg,
    heightInCm: input.heightInCm,
  })
  const mlPerKg = input.age >= OLDER_ADULT_AGE ? TOTAL_WATER_IN_ML_PER_KG.olderAdult : TOTAL_WATER_IN_ML_PER_KG.adult
  const minimum = MIN_BEVERAGES_IN_ML[input.age >= ADULT_REFERENCE_AGE ? "adult" : "child"][input.biologicalSex]

  const baseGoalInMl = roundMilliliters(
    Math.min(Math.max(referenceWeightInKg * mlPerKg * BEVERAGES_SHARE, minimum), MAX_BASE_GOAL_IN_ML),
  )

  const sweatRate = SWEAT_RATE_IN_ML_PER_HOUR[input.sweatLevel ?? DEFAULT_SWEAT_LEVEL]
  const styleFactor = input.trainingStyle === null ? 1 : TRAINING_STYLE_FACTOR[input.trainingStyle]
  const trainingAdjustmentInMl = roundMilliliters((input.trainingMinutes / 60) * sweatRate * styleFactor)

  const reproductiveAdjustmentInMl = REPRODUCTIVE_EXTRA_IN_ML[input.reproductiveStatus]

  return {
    dailyGoalInMl:
      baseGoalInMl + trainingAdjustmentInMl + reproductiveAdjustmentInMl + (input.climateAdjustmentInMl ?? 0),
    baseGoalInMl,
    trainingAdjustmentInMl,
    reproductiveAdjustmentInMl,
    climateAdjustmentInMl: input.climateAdjustmentInMl,
  }
}
