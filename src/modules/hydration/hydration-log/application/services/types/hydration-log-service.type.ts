export interface FindOrCreateHydrationLogInput {
  userId: string
  date: Date
}

export interface FindOrCreateManyHydrationLogsInput {
  userId: string
  range: {
    from: Date
    to: Date
  }
}
