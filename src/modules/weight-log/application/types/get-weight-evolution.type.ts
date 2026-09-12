import { WeightEvolutionHttpOutput } from "../../http/presenters/weight-evolution.presenter"

export interface GetWeightEvolutionInput {
  from?: Date
  to?: Date
}

export interface GetWeightEvolutionOutput {
  weightEvolution: WeightEvolutionHttpOutput
}
