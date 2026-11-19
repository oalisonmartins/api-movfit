import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { EvolutionSummary } from "src/shared/utils/evolution-calculator.util"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"
import { WeightLog } from "../../domain/entities/weight-log.entity"
import { WeightLogPresenter } from "./weight-log.presenter"

interface WeightEvolutionHttpInput {
  weightLogs: WeightLog[]
  summary: EvolutionSummary | null
  unitSystem: UnitSystem
}

export type WeightEvolutionHttpOutput = ReturnType<typeof WeightEvolutionPresenter.toHttp>

export class WeightEvolutionPresenter {
  static toHttp(input: WeightEvolutionHttpInput) {
    return {
      unitSystem: input.unitSystem,
      totalLogs: input.weightLogs.length,
      summary: input.summary
        ? {
            initialWeight: fromKilograms(input.summary.initialValue, input.unitSystem),
            currentWeight: fromKilograms(input.summary.currentValue, input.unitSystem),
            difference: fromKilograms(input.summary.difference, input.unitSystem),
            differenceInPercentage: input.summary.differenceInPercentage,
          }
        : null,
      history: input.weightLogs.map(weightLog =>
        WeightLogPresenter.toHttp({ weightLog, unitSystem: input.unitSystem }),
      ),
    }
  }
}
