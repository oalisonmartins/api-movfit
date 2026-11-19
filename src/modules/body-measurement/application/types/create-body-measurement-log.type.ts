import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import { BodyMeasurementLogHttpOutput } from "../../http/presenters/body-measurement-log.presenter"

export interface BodyMeasurementInput {
  site: BodyMeasurementSite
  /** Valor em cm (METRIC) ou in (IMPERIAL), conforme o sistema de medidas do usuário. */
  value: number
}

export interface CreateBodyMeasurementLogInput {
  date?: Date
  measurements?: BodyMeasurementInput[]
}

export interface CreateBodyMeasurementLogOutput {
  bodyMeasurementLog: BodyMeasurementLogHttpOutput
}
