import { calculateReferenceBodyWeight } from "src/shared/utils/calculate-reference-body-weight.util"
import { ADULT_AGE, DAYS_PER_WEEK } from "../../domain/constants/energy-balance.constant"
import type { MacroTargetCalculation, MacroTargetCalculationInput } from "../types/macro-target-calculation.type"
import { calculateBasalMetabolicRate } from "./calculate-basal-metabolic-rate.util"
import { calculateCalorieTarget } from "./calculate-calorie-target.util"
import { calculateTrainingEnergy } from "./calculate-training-energy.util"
import { distributeMacros } from "./distribute-macros.util"
import { resolveExpectedWeeklyWeightChange } from "./resolve-expected-weekly-weight-change.util"
import { resolveNonExerciseActivityFactor } from "./resolve-non-exercise-activity-factor.util"

/**
 * Calcula a meta diária: metabolismo basal × rotina fora do treino + gasto do treino (= manutenção pela fórmula),
 * mais a calibração aceita pela pessoa, mais o ajuste do ritmo de peso, com as travas de segurança.
 */
export const calculateMacroTarget = (input: MacroTargetCalculationInput): MacroTargetCalculation => {
  const isMinor = input.age < ADULT_AGE

  const basalMetabolicRateInKcal = calculateBasalMetabolicRate({
    age: input.age,
    biologicalSex: input.biologicalSex,
    weightInKg: input.weightInKg,
    heightInCm: input.heightInCm,
    bodyFatPercentage: input.bodyFatPercentage,
  })

  const activityFactor = resolveNonExerciseActivityFactor({
    activityLevel: input.activityLevel,
    averageDailySteps: input.averageDailySteps,
  })

  const trainingEnergy = calculateTrainingEnergy({
    weightInKg: input.weightInKg,
    sessionsPerWeek: input.training.sessionsPerWeek,
    sessionDurationInMinutes: input.training.sessionDurationInMinutes,
    style: input.training.style,
    weeklyCardioMinutes: input.training.weeklyCardioMinutes,
    isCardioCountedInSteps: input.averageDailySteps !== null,
  })

  const formulaMaintenanceInKcal = basalMetabolicRateInKcal * activityFactor + trainingEnergy.dailyAverageInKcal
  const maintenanceInKcal = formulaMaintenanceInKcal + input.calibrationAdjustmentInKcal

  const expectedWeeklyWeightChangeInKg = resolveExpectedWeeklyWeightChange({
    goal: input.goal,
    weightInKg: input.weightInKg,
    pace: input.weightGoal.pace,
    targetWeightInKg: input.weightGoal.targetWeightInKg,
    weeksUntilTargetDate: input.weightGoal.weeksUntilTargetDate,
    isMinor,
  })

  const calories = Math.round(
    calculateCalorieTarget({
      maintenanceInKcal,
      basalMetabolicRateInKcal,
      expectedWeeklyWeightChangeInKg,
      biologicalSex: input.biologicalSex,
      isMinor,
      reproductiveStatus: input.health.reproductiveStatus,
      pregnancyTrimester: input.health.pregnancyTrimester,
    }),
  )

  const macros = distributeMacros({
    calories,
    goal: input.goal,
    referenceWeightInKg: calculateReferenceBodyWeight({ weightInKg: input.weightInKg, heightInCm: input.heightInCm }),
    isMinor,
    hasDiabetes: input.health.hasDiabetes,
    hasKidneyDisease: input.health.hasKidneyDisease,
  })

  // Em metas por dia, o gasto da sessão sai da média semanal: o dia de treino ganha o que os de descanso perdem.
  const trainingDaysShare = Math.min(input.training.sessionsPerWeek, DAYS_PER_WEEK) / DAYS_PER_WEEK

  return {
    calories,
    ...macros,
    basalMetabolicRateInKcal: Math.round(basalMetabolicRateInKcal),
    formulaMaintenanceInKcal: Math.round(formulaMaintenanceInKcal),
    maintenanceInKcal: Math.round(maintenanceInKcal),
    expectedWeeklyWeightChangeInKg: Math.round(expectedWeeklyWeightChangeInKg * 1000) / 1000,
    trainingDayCalorieDelta: Math.round(trainingEnergy.sessionEnergyInKcal * (1 - trainingDaysShare)),
    restDayCalorieDelta: -Math.round(trainingEnergy.sessionEnergyInKcal * trainingDaysShare),
  }
}
