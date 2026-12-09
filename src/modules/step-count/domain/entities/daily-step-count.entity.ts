import type { StepCountSource } from "../enums/step-count-source.enum"

export class DailyStepCount {
  id!: string
  userId!: string
  date!: Date
  steps!: number
  source!: StepCountSource
  createdAt!: Date
  updatedAt!: Date
}
