import type { MacroTargetCalibrationMethod } from "../../enums/macro-target-calibration-method.enum"

export interface CreateMacroTargetSuggestionInput {
  userId: string
  method: MacroTargetCalibrationMethod
  currentAdjustmentInKcal: number
  suggestedAdjustmentInKcal: number
  currentCalories: number
  suggestedCalories: number
  observedWeeklyWeightChangeInKg: number
  expectedWeeklyWeightChangeInKg: number
  averageDailyIntakeInKcal: number | null
  weighInCount: number
  loggedDaysCount: number
  windowInDays: number
}

export interface FindMacroTargetSuggestionInput {
  userId: string
  suggestionId: string
}

export interface RespondMacroTargetSuggestionInput {
  userId: string
  suggestionId: string
  respondedAt: Date
}
