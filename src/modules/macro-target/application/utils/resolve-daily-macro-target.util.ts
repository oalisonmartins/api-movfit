import type { DailyMacroTarget } from "../types/macro-target-service.type"

const KCAL_PER_GRAM_OF_CARBOHYDRATE = 4

interface ResolveDailyMacroTargetInput {
  macroTarget: DailyMacroTarget & { trainingDayCalorieDelta: number; restDayCalorieDelta: number }
  usesTrainingDayTargets: boolean
  isTrainingDay: boolean
}

export const resolveDailyMacroTarget = ({
  macroTarget,
  usesTrainingDayTargets,
  isTrainingDay,
}: ResolveDailyMacroTargetInput): DailyMacroTarget => {
  const { trainingDayCalorieDelta, restDayCalorieDelta, ...dailyTarget } = macroTarget

  if (!usesTrainingDayTargets) return dailyTarget

  const delta = isTrainingDay ? trainingDayCalorieDelta : restDayCalorieDelta
  const carbohydratesInGrams = Math.max(
    Math.round(dailyTarget.carbohydratesInGrams + delta / KCAL_PER_GRAM_OF_CARBOHYDRATE),
    0,
  )
  const appliedDelta = (carbohydratesInGrams - dailyTarget.carbohydratesInGrams) * KCAL_PER_GRAM_OF_CARBOHYDRATE

  return {
    ...dailyTarget,
    calories: Math.round(dailyTarget.calories + appliedDelta),
    carbohydratesInGrams,
  }
}
