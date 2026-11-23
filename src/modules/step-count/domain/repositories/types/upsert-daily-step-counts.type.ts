import type { StepCountSource } from "../../enums/step-count-source.enum"

export interface UpsertDailyStepCountsInput {
  userId: string
  days: {
    date: Date
    steps: number
    source: StepCountSource
  }[]
}
