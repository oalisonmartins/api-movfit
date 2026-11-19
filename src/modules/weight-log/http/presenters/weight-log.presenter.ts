import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"
import { WeightLog } from "../../domain/entities/weight-log.entity"

interface WeightLogHttpInput {
  weightLog: WeightLog
  unitSystem: UnitSystem
}

export type WeightLogHttpOutput = ReturnType<typeof WeightLogPresenter.toHttp>

export class WeightLogPresenter {
  static toHttp(input: WeightLogHttpInput) {
    return {
      id: input.weightLog.id,
      date: input.weightLog.date,
      weight: fromKilograms(input.weightLog.weightInKg, input.unitSystem),
    }
  }
}
