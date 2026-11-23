import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { WeatherGridCell } from "../../domain/entities/weather-grid-cell.entity"
import type { DailyClimate, FindDailyClimateInput } from "../../domain/repositories/types/daily-climate.type"
import type {
  MarkWeatherForecastNotModifiedInput,
  SaveWeatherForecastInput,
} from "../../domain/repositories/types/save-weather-forecast.type"
import type { ActiveWeatherLocation } from "../../domain/repositories/types/weather-location.type"
import { WeatherRepository } from "../../domain/repositories/weather.repository"

@Injectable()
export class PrismaWeatherRepository extends BaseRepository implements WeatherRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findActiveLocations(updatedSince: Date): Promise<ActiveWeatherLocation[]> {
    const profiles = await this.db.profile.findMany({
      where: {
        locationUpdatedAt: { gte: updatedSince },
        approximateLatitude: { not: null },
        approximateLongitude: { not: null },
      },
      select: { approximateLatitude: true, approximateLongitude: true, timezone: true },
      distinct: ["approximateLatitude", "approximateLongitude", "timezone"],
    })

    return profiles.flatMap(({ approximateLatitude, approximateLongitude, timezone }) =>
      approximateLatitude === null || approximateLongitude === null
        ? []
        : [{ latitude: approximateLatitude, longitude: approximateLongitude, timezone }],
    )
  }

  async findGridCells(gridKeys: string[]): Promise<WeatherGridCell[]> {
    return this.db.weatherGridCell.findMany({
      where: { gridKey: { in: gridKeys } },
      select: {
        gridKey: true,
        latitude: true,
        longitude: true,
        elevationInMeters: true,
        lastModified: true,
        expiresAt: true,
        fetchedAt: true,
      },
    })
  }

  async saveForecast({ summaries, ...cell }: SaveWeatherForecastInput): Promise<void> {
    await this.db.$transaction(async tx => {
      await tx.weatherGridCell.upsert({
        where: { gridKey: cell.gridKey },
        create: cell,
        update: cell,
      })

      for (const summary of summaries) {
        const data = {
          maxTemperatureInCelsius: summary.maxTemperatureInCelsius,
          maxApparentTemperatureInCelsius: summary.maxApparentTemperatureInCelsius,
          relativeHumidityAtMax: summary.relativeHumidityAtMax,
        }

        await tx.weatherDailySummary.upsert({
          where: {
            gridKey_timezone_date: { gridKey: cell.gridKey, timezone: summary.timezone, date: summary.date },
          },
          create: { gridKey: cell.gridKey, timezone: summary.timezone, date: summary.date, ...data },
          update: data,
        })
      }
    })
  }

  async markNotModified({ gridKey, expiresAt, fetchedAt }: MarkWeatherForecastNotModifiedInput): Promise<void> {
    await this.db.weatherGridCell.update({
      where: { gridKey },
      data: { expiresAt, fetchedAt },
    })
  }

  async deleteSummariesBefore(date: Date): Promise<void> {
    await this.db.weatherDailySummary.deleteMany({ where: { date: { lt: date } } })
  }

  async findDailyClimate({ gridKey, timezone, date }: FindDailyClimateInput): Promise<DailyClimate | null> {
    const summary = await this.db.weatherDailySummary.findUnique({
      where: { gridKey_timezone_date: { gridKey, timezone, date } },
      select: {
        maxApparentTemperatureInCelsius: true,
        relativeHumidityAtMax: true,
        gridCell: { select: { elevationInMeters: true } },
      },
    })

    if (summary === null) return null

    return {
      maxApparentTemperatureInCelsius: summary.maxApparentTemperatureInCelsius,
      relativeHumidityAtMax: summary.relativeHumidityAtMax,
      elevationInMeters: summary.gridCell.elevationInMeters,
    }
  }
}
