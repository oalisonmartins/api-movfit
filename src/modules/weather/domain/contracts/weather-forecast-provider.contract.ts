import type { FetchWeatherForecastInput, WeatherForecastResult } from "./types/weather-forecast.type"

export abstract class WeatherForecastProvider {
  abstract isConfigured(): boolean
  abstract fetchForecast(input: FetchWeatherForecastInput): Promise<WeatherForecastResult>
}
