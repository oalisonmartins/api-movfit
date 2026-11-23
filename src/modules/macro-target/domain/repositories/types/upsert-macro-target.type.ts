export interface UpsertMacroTargetInput {
  userId: string
  calories: number
  proteinsInGrams: number
  carbohydratesInGrams: number
  fatsInGrams: number
  fibersInGrams: number
  addedSugarsInGrams: number
  totalSugarsInGrams: number
  trainingDayCalorieDelta: number
  restDayCalorieDelta: number
}
