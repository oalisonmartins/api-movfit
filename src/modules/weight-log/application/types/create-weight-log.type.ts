import type { WeightLogHttpOutput } from "../../http/presenters/weight-log.presenter"

export interface CreateWeightLogInput {
  /** Peso em kg (METRIC) ou lb (IMPERIAL), conforme o sistema de medidas do usuário. */
  weight: number
  /** Dia de calendário do registro; quando ausente, assume hoje no fuso do usuário. */
  date?: Date
}

export interface CreateWeightLogOutput {
  weightLog: WeightLogHttpOutput
}
