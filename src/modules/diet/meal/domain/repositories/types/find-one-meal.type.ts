export interface FindOneMealInput {
  userId: string
  scheduledTimeInSeconds: number
  /** Quando informado, busca na dieta indicada; caso contrário, na dieta ativa. */
  dietId?: string
}
