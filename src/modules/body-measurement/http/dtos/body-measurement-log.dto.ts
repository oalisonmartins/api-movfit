import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import { BodyMeasurementEntryHttpOutput } from "../presenters/body-measurement-entry.presenter"
import { BodyMeasurementLogHttpOutput } from "../presenters/body-measurement-log.presenter"

export class BodyMeasurementDto implements BodyMeasurementEntryHttpOutput {
  id: string
  site: BodyMeasurementSite
  valueInCm: number
}

export class BodyMeasurementLogDto implements BodyMeasurementLogHttpOutput {
  id: string
  userId: string
  date: Date
  totalMeasurements: number
  measurements: BodyMeasurementDto[]
}
