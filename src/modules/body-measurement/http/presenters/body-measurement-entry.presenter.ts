import { BodyMeasurementEntry } from "../../domain/entities/body-measurement-entry.entity"

interface BodyMeasurementEntryHttpInput {
  bodyMeasurementEntry: BodyMeasurementEntry
}

export type BodyMeasurementEntryHttpOutput = ReturnType<typeof BodyMeasurementEntryPresenter.toHttp>

export class BodyMeasurementEntryPresenter {
  static toHttp(input: BodyMeasurementEntryHttpInput) {
    return {
      id: input.bodyMeasurementEntry.id,
      site: input.bodyMeasurementEntry.site,
      valueInCm: input.bodyMeasurementEntry.valueInCm,
    }
  }
}
