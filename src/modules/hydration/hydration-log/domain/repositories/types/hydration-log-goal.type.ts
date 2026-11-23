export interface HydrationLogGoalInput {
  dailyGoalInMl: number
  baseGoalInMl: number
  trainingAdjustmentInMl: number
  reproductiveAdjustmentInMl: number
  climateAdjustmentInMl: number | null
  maxApparentTemperatureInCelsius: number | null
}
