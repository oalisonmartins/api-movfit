import type { MacroTargetCalibrationMethod } from "../../domain/enums/macro-target-calibration-method.enum"

export interface CalculateCalibrationSuggestionInput {
  observedWeeklyWeightChangeInKg: number
  averageDailyIntakeInKcal: number | null
  formulaMaintenanceInKcal: number
  maintenanceInKcal: number
  currentAdjustmentInKcal: number
  currentCalories: number
}

export interface CalibrationSuggestion {
  method: MacroTargetCalibrationMethod
  suggestedAdjustmentInKcal: number
  expectedWeeklyWeightChangeInKg: number
}
