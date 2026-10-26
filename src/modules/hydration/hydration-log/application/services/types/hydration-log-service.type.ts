export interface FindOrCreateHydrationLogInput {
  userId: string
  date: Date
}

export interface FindOrCreateTodayHydrationLogInput {
  userId: string
  timezone: string
}

export interface FindOrCreateManyHydrationLogsInput {
  userId: string
  range: {
    from: Date
    to: Date
  }
}
