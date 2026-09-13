import type { WeightLogHttpOutput } from "../../http/presenters/weight-log.presenter"

export interface CreateWeightLogInput {
  weightInKg: number
  date: Date
}

export interface CreateWeightLogOutput {
  weightLog: WeightLogHttpOutput
}
