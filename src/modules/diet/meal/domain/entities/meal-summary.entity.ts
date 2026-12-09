/** Refeição sem os alimentos, receitas e lançamentos. */
export class MealSummary {
  id!: string
  name!: string
  scheduledTimeInSeconds!: number
  userId!: string
  dietId!: string
  createdAt!: Date
  updatedAt!: Date
}
