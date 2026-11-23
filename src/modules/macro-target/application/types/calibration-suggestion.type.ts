import type { MacroTargetCalibrationMethod } from "../../domain/enums/macro-target-calibration-method.enum"

export interface CalculateCalibrationSuggestionInput {
  observedWeeklyWeightChangeInKg: number
  /** Média diária registrada; `null` quando a alimentação não foi registrada em dias suficientes. */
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
