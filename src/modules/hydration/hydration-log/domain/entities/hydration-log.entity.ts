export class HydrationLog {
  id!: string
  userId!: string
  date!: Date
  dailyGoalInMl!: number
  totalConsumedInMl!: number
  /** Composição da meta; `null` em registros anteriores ao detalhamento. */
  baseGoalInMl!: number | null
  trainingAdjustmentInMl!: number
  reproductiveAdjustmentInMl!: number
  /** Fica fixo depois de aplicado no dia; `null` enquanto o clima não foi aplicado (ou sem localização). */
  climateAdjustmentInMl!: number | null
  maxApparentTemperatureInCelsius!: number | null
  climateNotifiedAt!: Date | null
  createdAt!: Date
  updatedAt!: Date
}
