import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { WeightLog } from "../../domain/entities/weight-log.entity"

export interface CreateWeightLogInput {
  weight: number
  date?: Date
}

export interface CreateWeightLogOutput {
  weightLog: WeightLog
  unitSystem: UnitSystem
}
