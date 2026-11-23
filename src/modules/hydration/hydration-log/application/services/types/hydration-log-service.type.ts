export interface FindOrCreateHydrationLogInput {
  userId: string
  date: Date
  /** Fuso do perfil: define o que é "hoje" (registros passados não são recalculados). */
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
