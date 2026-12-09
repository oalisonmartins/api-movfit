export class HydrationLog {
  id!: string
  userId!: string
  date!: Date
  dailyGoalInMl!: number
  totalConsumedInMl!: number
  baseGoalInMl!: number | null
  trainingAdjustmentInMl!: number
  reproductiveAdjustmentInMl!: number
  climateAdjustmentInMl!: number | null
  maxApparentTemperatureInCelsius!: number | null
  createdAt!: Date
  updatedAt!: Date
}
