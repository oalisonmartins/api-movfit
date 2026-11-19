import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromCentimeters } from "src/shared/utils/from-centimeters.util"
import type { SiteEvolution } from "../../application/types/get-body-measurement-evolution.type"

interface BodyMeasurementEvolutionHttpInput {
  siteEvolutions: SiteEvolution[]
  unitSystem: UnitSystem
}

export type BodyMeasurementEvolutionHttpOutput = ReturnType<typeof BodyMeasurementEvolutionPresenter.toHttp>

export class BodyMeasurementEvolutionPresenter {
  static toHttp(input: BodyMeasurementEvolutionHttpInput) {
    return {
      unitSystem: input.unitSystem,
      totalSites: input.siteEvolutions.length,
      sites: input.siteEvolutions.map(siteEvolution => ({
        site: siteEvolution.site,
        totalMeasurements: siteEvolution.history.length,
        summary: {
          initialValue: fromCentimeters(siteEvolution.summary.initialValue, input.unitSystem),
          currentValue: fromCentimeters(siteEvolution.summary.currentValue, input.unitSystem),
          difference: fromCentimeters(siteEvolution.summary.difference, input.unitSystem),
          differenceInPercentage: siteEvolution.summary.differenceInPercentage,
        },
        history: siteEvolution.history.map(record => ({
          id: record.id,
          date: record.date,
          value: fromCentimeters(record.valueInCm, input.unitSystem),
        })),
      })),
    }
  }
}
