export interface FindOneHydrationLogInput {
  userId: string
}

export interface FindOneByDateInput extends FindOneHydrationLogInput {
  date: Date
}

export interface FindOneByEntryInput extends FindOneHydrationLogInput {
  id: string
  hydrationEntryId: string
}

export interface FindOneByIdInput extends FindOneHydrationLogInput {
  id: string
}
