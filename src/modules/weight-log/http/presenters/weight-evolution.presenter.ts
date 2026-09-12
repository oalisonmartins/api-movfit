import type { EvolutionSummary } from "src/shared/utils/evolution-calculator.util"
import { WeightLog } from "../../domain/entities/weight-log.entity"
import { WeightLogPresenter } from "./weight-log.presenter"

interface WeightEvolutionHttpInput {
  weightLogs: WeightLog[]
  summary: EvolutionSummary | null
}

export type WeightEvolutionHttpOutput = ReturnType<typeof WeightEvolutionPresenter.toHttp>

export class WeightEvolutionPresenter {
  static toHttp(input: WeightEvolutionHttpInput) {
    return {
      totalLogs: input.weightLogs.length,
      summary: input.summary
        ? {
            initialWeightInKg: input.summary.initialValue,
            currentWeightInKg: input.summary.currentValue,
            differenceInKg: input.summary.difference,
            differenceInPercentage: input.summary.differenceInPercentage,
          }
        : null,
      history: input.weightLogs.map(weightLog => WeightLogPresenter.toHttp({ weightLog })),
    }
  }
}
