import { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"
import { BodyMeasurementEntryPresenter } from "./body-measurement-entry.presenter"

interface BodyMeasurementLogHttpInput {
  bodyMeasurementLog: BodyMeasurementLog
}

export type BodyMeasurementLogHttpOutput = ReturnType<typeof BodyMeasurementLogPresenter.toHttp>

export class BodyMeasurementLogPresenter {
  static toHttp(input: BodyMeasurementLogHttpInput) {
    return {
      id: input.bodyMeasurementLog.id,
      userId: input.bodyMeasurementLog.userId,
      date: input.bodyMeasurementLog.date,
      totalMeasurements: input.bodyMeasurementLog.bodyMeasurementEntries.length,
      measurements: input.bodyMeasurementLog.bodyMeasurementEntries.map(bodyMeasurementEntry =>
        BodyMeasurementEntryPresenter.toHttp({ bodyMeasurementEntry }),
      ),
    }
  }
}
