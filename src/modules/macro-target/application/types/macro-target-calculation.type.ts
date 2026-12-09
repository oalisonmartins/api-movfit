import type { ReproductiveStatus } from "src/modules/health-profile/domain/enums/reproductive-status.enum"
import type { PregnancyTrimester } from "src/modules/health-profile/domain/types/pregnancy-trimester.type"
import type { ActivityLevel } from "src/modules/profile/domain/enums/activity-level.enum"
import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import type { Goal } from "src/modules/profile/domain/enums/goal.enum"
import type { WeightChangePace } from "src/modules/profile/domain/enums/weight-change-pace.enum"
import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"

export interface MacroTargetTrainingInput {
  sessionsPerWeek: number
  sessionDurationInMinutes: number
  style: TrainingStyle | null
  weeklyCardioMinutes: number | null
}

export interface MacroTargetWeightGoalInput {
  pace: WeightChangePace | null
  targetWeightInKg: number | null
  weeksUntilTargetDate: number | null
}

export interface MacroTargetHealthInput {
  reproductiveStatus: ReproductiveStatus
  pregnancyTrimester: PregnancyTrimester | null
  hasDiabetes: boolean
  hasKidneyDisease: boolean
}

export interface MacroTargetCalculationInput {
  age: number
  biologicalSex: BiologicalSex
  weightInKg: number
  heightInCm: number
  goal: Goal
  activityLevel: ActivityLevel
  bodyFatPercentage: number | null
  averageDailySteps: number | null
  training: MacroTargetTrainingInput
  weightGoal: MacroTargetWeightGoalInput
  health: MacroTargetHealthInput
  calibrationAdjustmentInKcal: number
}

export interface MacroNutrients {
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number
  addedSugarsInGrams: number
  totalSugarsInGrams: number
}

export interface MacroTargetCalculation extends MacroNutrients {
  calories: number
  basalMetabolicRateInKcal: number
  formulaMaintenanceInKcal: number
  maintenanceInKcal: number
  expectedWeeklyWeightChangeInKg: number
  trainingDayCalorieDelta: number
  restDayCalorieDelta: number
}
