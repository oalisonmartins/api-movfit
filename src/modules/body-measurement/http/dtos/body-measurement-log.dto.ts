import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { BodyMeasurementEntryHttpOutput } from "../presenters/body-measurement-entry.presenter"
import { BodyMeasurementLogHttpOutput } from "../presenters/body-measurement-log.presenter"

export class BodyMeasurementDto implements BodyMeasurementEntryHttpOutput {
  id: string
  site: BodyMeasurementSite
  /** Valor em cm (METRIC) ou in (IMPERIAL). */
  value: number
}

export class BodyMeasurementLogDto implements BodyMeasurementLogHttpOutput {
  id: string
  userId: string
  date: Date
  unitSystem: UnitSystem
  totalMeasurements: number
  measurements: BodyMeasurementDto[]
}
