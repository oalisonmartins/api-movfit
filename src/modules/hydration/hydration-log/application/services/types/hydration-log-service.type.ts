export interface FindOrCreateHydrationLogInput {
  userId: string
  date: Date
  timezone: string
}

export interface FindOrCreateTodayHydrationLogInput {
  userId: string
  timezone: string
}

export interface FindOrCreateManyHydrationLogsInput {
  userId: string
  timezone: string
  range: {
    from: Date
    to: Date
  }
}
