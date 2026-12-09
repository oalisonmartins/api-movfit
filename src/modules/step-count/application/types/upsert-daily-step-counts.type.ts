import type { StepCountSource } from "../../domain/enums/step-count-source.enum"

export interface UpsertDailyStepCountsUseCaseInput {
  days: {
    date: Date
    steps: number
    source: StepCountSource
  }[]
}
