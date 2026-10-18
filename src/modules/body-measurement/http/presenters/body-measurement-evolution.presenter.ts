import type { SiteEvolution } from "../../application/types/get-body-measurement-evolution.type"

interface BodyMeasurementEvolutionHttpInput {
  siteEvolutions: SiteEvolution[]
}

export type BodyMeasurementEvolutionHttpOutput = ReturnType<typeof BodyMeasurementEvolutionPresenter.toHttp>

export class BodyMeasurementEvolutionPresenter {
  static toHttp(input: BodyMeasurementEvolutionHttpInput) {
    return {
      totalSites: input.siteEvolutions.length,
      sites: input.siteEvolutions.map(siteEvolution => ({
        site: siteEvolution.site,
        totalMeasurements: siteEvolution.history.length,
        summary: {
          initialValueInCm: siteEvolution.summary.initialValue,
          currentValueInCm: siteEvolution.summary.currentValue,
          differenceInCm: siteEvolution.summary.difference,
          differenceInPercentage: siteEvolution.summary.differenceInPercentage,
        },
        history: siteEvolution.history.map(record => ({
          id: record.id,
          date: record.date,
          valueInCm: record.valueInCm,
        })),
      })),
    }
  }
}
