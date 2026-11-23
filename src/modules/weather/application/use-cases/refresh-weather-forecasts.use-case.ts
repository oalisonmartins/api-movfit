import { Injectable, Logger } from "@nestjs/common"
import { differenceInHours, subDays } from "date-fns"
import {
  ACTIVE_LOCATION_WINDOW_IN_DAYS,
  MIN_REFRESH_INTERVAL_IN_HOURS,
  SUMMARY_RETENTION_IN_DAYS,
} from "../../domain/constants/weather-refresh.constant"
import { WeatherForecastProvider } from "../../domain/contracts/weather-forecast-provider.contract"
import type { WeatherGridCell } from "../../domain/entities/weather-grid-cell.entity"
import { WeatherRepository } from "../../domain/repositories/weather.repository"
import { summarizeDailyWeather } from "../utils/summarize-daily-weather.util"
import { toWeatherGridKey } from "../utils/to-weather-grid-key.util"

interface WeatherArea {
  latitude: number
  longitude: number
  timezones: Set<string>
}

/**
 * Atualiza a previsão das áreas com usuários ativos. Cada área (0,1°) é buscada uma vez para todos que estão nela,
 * no máximo a cada 6 h e nunca antes do `Expires` do provedor; a leitura da meta de água só consulta este cache.
 */
@Injectable()
export class RefreshWeatherForecastsUseCase {
  private readonly logger = new Logger(RefreshWeatherForecastsUseCase.name)

  constructor(
    private readonly weatherRepository: WeatherRepository,
    private readonly weatherForecastProvider: WeatherForecastProvider,
  ) {}

  async execute(): Promise<void> {
    if (!this.weatherForecastProvider.isConfigured()) {
      this.logger.warn("MET_NORWAY_USER_AGENT ausente: a meta de água não será ajustada pelo clima.")
      return
    }

    const now = new Date()
    const locations = await this.weatherRepository.findActiveLocations(subDays(now, ACTIVE_LOCATION_WINDOW_IN_DAYS))
    const areas = this.groupByArea(locations)

    const cells = await this.weatherRepository.findGridCells([...areas.keys()])
    const cellsByKey = new Map(cells.map(cell => [cell.gridKey, cell]))

    for (const [gridKey, area] of areas) {
      const cell = cellsByKey.get(gridKey)

      if (!this.shouldRefresh(cell, now)) continue

      try {
        await this.refreshArea({ gridKey, area, cell, now })
      } catch (error) {
        this.logger.warn(`Falha ao atualizar o clima da área ${gridKey}`, error instanceof Error ? error.stack : error)
      }
    }

    await this.weatherRepository.deleteSummariesBefore(subDays(now, SUMMARY_RETENTION_IN_DAYS))
  }

  private groupByArea(
    locations: { latitude: number; longitude: number; timezone: string }[],
  ): Map<string, WeatherArea> {
    const areas = new Map<string, WeatherArea>()

    for (const location of locations) {
      const gridKey = toWeatherGridKey(location)
      const area = areas.get(gridKey) ?? {
        latitude: location.latitude,
        longitude: location.longitude,
        timezones: new Set<string>(),
      }

      area.timezones.add(location.timezone)
      areas.set(gridKey, area)
    }

    return areas
  }

  private shouldRefresh(cell: WeatherGridCell | undefined, now: Date): boolean {
    if (!cell?.fetchedAt) return true

    const isExpired = cell.expiresAt === null || cell.expiresAt.getTime() <= now.getTime()

    return isExpired && differenceInHours(now, cell.fetchedAt) >= MIN_REFRESH_INTERVAL_IN_HOURS
  }

  private async refreshArea({
    gridKey,
    area,
    cell,
    now,
  }: {
    gridKey: string
    area: WeatherArea
    cell: WeatherGridCell | undefined
    now: Date
  }): Promise<void> {
    const forecast = await this.weatherForecastProvider.fetchForecast({
      latitude: area.latitude,
      longitude: area.longitude,
      ifModifiedSince: cell?.lastModified ?? null,
    })

    if (forecast.status === "NOT_MODIFIED") {
      if (cell) {
        await this.weatherRepository.markNotModified({ gridKey, expiresAt: forecast.expiresAt, fetchedAt: now })
      }
      return
    }

    await this.weatherRepository.saveForecast({
      gridKey,
      latitude: area.latitude,
      longitude: area.longitude,
      elevationInMeters: forecast.elevationInMeters,
      lastModified: forecast.lastModified,
      expiresAt: forecast.expiresAt,
      fetchedAt: now,
      summaries: [...area.timezones].flatMap(timezone => summarizeDailyWeather({ hours: forecast.hours, timezone })),
    })
  }
}
