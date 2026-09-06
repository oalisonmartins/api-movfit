export interface FindManyNutritionEntriesInput {
  userId: string
  consumedAt: {
    gte: Date
    lte: Date
  }
}
