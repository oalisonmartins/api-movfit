import type { WeatherGridCell } from "../entities/weather-grid-cell.entity"
import type { DailyClimate, FindDailyClimateInput } from "./types/daily-climate.type"
import type { MarkWeatherForecastNotModifiedInput, SaveWeatherForecastInput } from "./types/save-weather-forecast.type"
import type { ActiveWeatherLocation } from "./types/weather-location.type"

export abstract class WeatherRepository {
  /** Localizações (arredondadas) enviadas desde `updatedSince`, sem repetição por área e fuso. */
  abstract findActiveLocations(updatedSince: Date): Promise<ActiveWeatherLocation[]>
  abstract findGridCells(gridKeys: string[]): Promise<WeatherGridCell[]>
  abstract saveForecast(input: SaveWeatherForecastInput): Promise<void>
  abstract markNotModified(input: MarkWeatherForecastNotModifiedInput): Promise<void>
  abstract deleteSummariesBefore(date: Date): Promise<void>
  /** Resumo do dia já em cache para a área e o fuso; nunca consulta o provedor. */
  abstract findDailyClimate(input: FindDailyClimateInput): Promise<DailyClimate | null>
}
