import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import { BodyMeasurementLogHttpOutput } from "../../http/presenters/body-measurement-log.presenter"

export interface BodyMeasurementInput {
  site: BodyMeasurementSite
  valueInCm: number
}

export interface CreateBodyMeasurementLogInput {
  date?: Date
  measurements?: BodyMeasurementInput[]
}

export interface CreateBodyMeasurementLogOutput {
  bodyMeasurementLog: BodyMeasurementLogHttpOutput
}
