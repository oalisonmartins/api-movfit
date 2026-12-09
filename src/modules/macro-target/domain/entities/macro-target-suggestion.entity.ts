import type { MacroTargetCalibrationMethod } from "../enums/macro-target-calibration-method.enum"
import type { MacroTargetSuggestionStatus } from "../enums/macro-target-suggestion-status.enum"

export class MacroTargetSuggestion {
  id!: string
  userId!: string
  status!: MacroTargetSuggestionStatus
  method!: MacroTargetCalibrationMethod
  currentAdjustmentInKcal!: number
  suggestedAdjustmentInKcal!: number
  currentCalories!: number
  suggestedCalories!: number
  observedWeeklyWeightChangeInKg!: number
  expectedWeeklyWeightChangeInKg!: number
  averageDailyIntakeInKcal!: number | null
  weighInCount!: number
  loggedDaysCount!: number
  windowInDays!: number
  respondedAt!: Date | null
  createdAt!: Date
}
