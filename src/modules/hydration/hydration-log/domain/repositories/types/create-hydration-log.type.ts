export interface CreateHydrationLogInput {
  userId: string
  data: {
    dailyGoalInMl: number
    date: Date
  }
}
