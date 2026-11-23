export interface HourlyWeather {
  time: Date
  airTemperatureInCelsius: number
  relativeHumidity: number
}

export interface FetchWeatherForecastInput {
  latitude: number
  longitude: number
  /** Valor de `Last-Modified` da última resposta, para o provedor devolver 304 quando nada mudou. */
  ifModifiedSince: string | null
}

export type WeatherForecastResult =
  | {
      status: "NOT_MODIFIED"
      expiresAt: Date | null
    }
  | {
      status: "UPDATED"
      expiresAt: Date | null
      lastModified: string | null
      elevationInMeters: number | null
      hours: HourlyWeather[]
    }
