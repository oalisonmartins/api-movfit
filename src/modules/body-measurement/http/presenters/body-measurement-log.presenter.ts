import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"
import { BodyMeasurementEntryPresenter } from "./body-measurement-entry.presenter"

interface BodyMeasurementLogHttpInput {
  bodyMeasurementLog: BodyMeasurementLog
  unitSystem: UnitSystem
}

export type BodyMeasurementLogHttpOutput = ReturnType<typeof BodyMeasurementLogPresenter.toHttp>

export class BodyMeasurementLogPresenter {
  static toHttp(input: BodyMeasurementLogHttpInput) {
    return {
      id: input.bodyMeasurementLog.id,
      userId: input.bodyMeasurementLog.userId,
      date: input.bodyMeasurementLog.date,
      unitSystem: input.unitSystem,
      totalMeasurements: input.bodyMeasurementLog.bodyMeasurementEntries.length,
      measurements: input.bodyMeasurementLog.bodyMeasurementEntries.map(bodyMeasurementEntry =>
        BodyMeasurementEntryPresenter.toHttp({ bodyMeasurementEntry, unitSystem: input.unitSystem }),
      ),
    }
  }
}
