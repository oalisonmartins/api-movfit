export interface FindManyNutritionEntriesInput {
  userId: string
  consumedAt: {
    gte: Date
    lt: Date
  }
}
