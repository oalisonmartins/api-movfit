export class MacroTarget {
  id!: string
  userId!: string
  calories!: number
  proteinsInGrams!: number
  carbohydratesInGrams!: number
  fatsInGrams!: number
  fibersInGrams!: number
  totalSugarsInGrams!: number
  addedSugarsInGrams!: number
  /** Diferença de calorias (só carboidrato) em dia de treino e de descanso. */
  trainingDayCalorieDelta!: number
  restDayCalorieDelta!: number
  createdAt!: Date
  updatedAt!: Date
}
