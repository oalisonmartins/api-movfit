import { Injectable } from "@nestjs/common"
import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import { RequestContextService } from "src/shared/context/request-context.service"
import { calculateEvolution } from "src/shared/utils/evolution-calculator.util"
import { resolveBoundedDateRange } from "src/shared/utils/resolve-bounded-date-range.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { BodyMeasurementEvolutionPresenter } from "../../http/presenters/body-measurement-evolution.presenter"
import {
  GetBodyMeasurementEvolutionInput,
  GetBodyMeasurementEvolutionOutput,
  SiteEvolution,
  SiteMeasurementRecord,
} from "../types/get-body-measurement-evolution.type"

@Injectable()
export class GetBodyMeasurementsEvolutionUseCase {
  constructor(
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetBodyMeasurementEvolutionInput): Promise<GetBodyMeasurementEvolutionOutput> {
    const userId = this.requestContext.getUserId()

    const bodyMeasurementLogs = await this.bodyMeasurementLogRepository.findManyByUserId({
      userId,
      sites: input.sites,
      range: resolveBoundedDateRange({ from: input.from, to: input.to, today: toCalendarDay(new Date()) }),
    })

    const historyBySite = this.groupHistoryBySite(bodyMeasurementLogs)

    const siteEvolutions = [...historyBySite.entries()].map(
      ([site, history]): SiteEvolution => ({
        site,
        history,
        summary: calculateEvolution({
          initialValue: history[0].valueInCm,
          currentValue: history[history.length - 1].valueInCm,
        }),
      }),
    )

    return {
      bodyMeasurementEvolution: BodyMeasurementEvolutionPresenter.toHttp({
        siteEvolutions,
        unitSystem: this.requestContext.getUnitSystem(),
      }),
    }
  }

  private groupHistoryBySite(
    bodyMeasurementLogs: BodyMeasurementLog[],
  ): Map<BodyMeasurementSite, SiteMeasurementRecord[]> {
    return bodyMeasurementLogs.reduce((historyBySite, bodyMeasurementLog) => {
      for (const entry of bodyMeasurementLog.bodyMeasurementEntries) {
        const history = historyBySite.get(entry.site) ?? []

        history.push({
          id: entry.id,
          date: bodyMeasurementLog.date,
          valueInCm: entry.valueInCm,
        })

        historyBySite.set(entry.site, history)
      }

      return historyBySite
    }, new Map<BodyMeasurementSite, SiteMeasurementRecord[]>())
  }
}
