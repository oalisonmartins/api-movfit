import type { WeightLogHttpOutput } from "../../http/presenters/weight-log.presenter"

export interface CreateWeightLogInput {
  weightInKg: number
  /** Dia de calendário do registro; quando ausente, assume hoje no fuso do usuário. */
  date?: Date
}

export interface CreateWeightLogOutput {
  weightLog: WeightLogHttpOutput
}
