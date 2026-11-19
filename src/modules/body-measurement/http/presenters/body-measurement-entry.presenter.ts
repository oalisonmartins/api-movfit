import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromCentimeters } from "src/shared/utils/from-centimeters.util"
import { BodyMeasurementEntry } from "../../domain/entities/body-measurement-entry.entity"

interface BodyMeasurementEntryHttpInput {
  bodyMeasurementEntry: BodyMeasurementEntry
  unitSystem: UnitSystem
}

export type BodyMeasurementEntryHttpOutput = ReturnType<typeof BodyMeasurementEntryPresenter.toHttp>

export class BodyMeasurementEntryPresenter {
  static toHttp(input: BodyMeasurementEntryHttpInput) {
    return {
      id: input.bodyMeasurementEntry.id,
      site: input.bodyMeasurementEntry.site,
      value: fromCentimeters(input.bodyMeasurementEntry.valueInCm, input.unitSystem),
    }
  }
}
