import type { StepCountSource } from "../../domain/enums/step-count-source.enum"

export interface UpsertDailyStepCountsUseCaseInput {
  days: {
    /** Dia de calendário (yyyy-MM-dd) no fuso do perfil. */
    date: Date
    steps: number
    source: StepCountSource
  }[]
}
