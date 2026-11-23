export interface EvolutionData {
  weightLogs: { date: Date; weightInKg: number }[]
  dailyIntakes: { date: Date; calories: number }[]
}

export interface FindEvolutionDataInput {
  userId: string
  from: Date
  to: Date
}
