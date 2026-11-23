import type { DailyWeatherSummary } from "../../../application/types/daily-weather-summary.type"

export interface SaveWeatherForecastInput {
  gridKey: string
  latitude: number
  longitude: number
  elevationInMeters: number | null
  lastModified: string | null
  expiresAt: Date | null
  fetchedAt: Date
  summaries: DailyWeatherSummary[]
}

export interface MarkWeatherForecastNotModifiedInput {
  gridKey: string
  expiresAt: Date | null
  fetchedAt: Date
}
