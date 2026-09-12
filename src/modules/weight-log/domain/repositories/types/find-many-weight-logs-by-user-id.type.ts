export interface FindManyWeightLogsByUserIdInput {
  userId: string
  range?: {
    from?: Date
    to?: Date
  }
}
