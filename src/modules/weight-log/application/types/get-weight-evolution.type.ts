import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { EvolutionSummary } from "src/shared/utils/evolution-calculator.util"
import type { WeightLog } from "../../domain/entities/weight-log.entity"

export interface GetWeightEvolutionInput {
  from?: Date
  to?: Date
}

export interface GetWeightEvolutionOutput {
  weightLogs: WeightLog[]
  summary: EvolutionSummary | null
  unitSystem: UnitSystem
}
