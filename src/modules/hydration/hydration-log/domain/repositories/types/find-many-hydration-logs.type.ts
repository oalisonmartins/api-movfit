export interface FindManyHydrationLogsInput {
  userId: string
  date: {
    from: Date
    to: Date
  }
}
