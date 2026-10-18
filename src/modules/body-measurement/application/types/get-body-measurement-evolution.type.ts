import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { EvolutionSummary } from "src/shared/utils/evolution-calculator.util"
import { BodyMeasurementEvolutionHttpOutput } from "../../http/presenters/body-measurement-evolution.presenter"

export interface GetBodyMeasurementEvolutionInput {
  sites?: BodyMeasurementSite[]
  from?: Date
  to?: Date
}

export interface SiteMeasurementRecord {
  id: string
  date: Date
  valueInCm: number
}

export interface SiteEvolution {
  site: BodyMeasurementSite
  summary: EvolutionSummary
  history: SiteMeasurementRecord[]
}

export interface GetBodyMeasurementEvolutionOutput {
  bodyMeasurementEvolution: BodyMeasurementEvolutionHttpOutput
}
