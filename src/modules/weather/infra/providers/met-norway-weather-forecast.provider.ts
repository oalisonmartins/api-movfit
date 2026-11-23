import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { WeatherForecastUnavailableError } from "../../application/errors/weather-forecast-unavailable.error"
import type {
  FetchWeatherForecastInput,
  HourlyWeather,
  WeatherForecastResult,
} from "../../domain/contracts/types/weather-forecast.type"
import { WeatherForecastProvider } from "../../domain/contracts/weather-forecast-provider.contract"

const MET_NORWAY_FORECAST_URL = "https://api.met.no/weatherapi/locationforecast/2.0/compact"
const REQUEST_TIMEOUT_IN_MS = 8000
const NOT_MODIFIED_STATUS = 304
/** A MET Norway aceita no máximo 4 casas decimais nas coordenadas. */
const COORDINATE_DECIMALS = 4

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const readFiniteNumber = (record: UnknownRecord, key: string): number | null => {
  const value = record[key]

  return typeof value === "number" && Number.isFinite(value) ? value : null
}

const parseHttpDate = (value: string | null): Date | null => {
  if (value === null) return null

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? null : date
}

const readElevation = (body: UnknownRecord): number | null => {
  const geometry = body.geometry

  if (!isRecord(geometry) || !Array.isArray(geometry.coordinates)) return null

  const elevation: unknown = geometry.coordinates[2]

  return typeof elevation === "number" && Number.isFinite(elevation) ? elevation : null
}

const readHourlyWeather = (entry: unknown): HourlyWeather | null => {
  if (!isRecord(entry) || typeof entry.time !== "string" || !isRecord(entry.data)) return null

  const instant = entry.data.instant

  if (!isRecord(instant) || !isRecord(instant.details)) return null

  const airTemperatureInCelsius = readFiniteNumber(instant.details, "air_temperature")
  const relativeHumidity = readFiniteNumber(instant.details, "relative_humidity")
  const time = new Date(entry.time)

  if (airTemperatureInCelsius === null || relativeHumidity === null || Number.isNaN(time.getTime())) return null

  return { time, airTemperatureInCelsius, relativeHumidity }
}

/**
 * Previsão horária da MET Norway (Locationforecast 2.0, gratuita inclusive para uso comercial, dados CC BY 4.0).
 * Os termos exigem um `User-Agent` que identifique o app (genéricos são bloqueados) e o respeito ao cache HTTP
 * (`Expires`/`If-Modified-Since`). Sem `MET_NORWAY_USER_AGENT`, o clima fica desligado.
 */
@Injectable()
export class MetNorwayWeatherForecastProvider extends WeatherForecastProvider {
  private readonly userAgent: string | undefined

  constructor(configService: ConfigService) {
    super()
    this.userAgent = configService.get<string>("MET_NORWAY_USER_AGENT")?.trim() || undefined
  }

  isConfigured(): boolean {
    return this.userAgent !== undefined
  }

  async fetchForecast({
    latitude,
    longitude,
    ifModifiedSince,
  }: FetchWeatherForecastInput): Promise<WeatherForecastResult> {
    if (this.userAgent === undefined) {
      throw new WeatherForecastUnavailableError()
    }

    const url = new URL(MET_NORWAY_FORECAST_URL)
    url.searchParams.set("lat", latitude.toFixed(COORDINATE_DECIMALS))
    url.searchParams.set("lon", longitude.toFixed(COORDINATE_DECIMALS))

    const headers: Record<string, string> = { "User-Agent": this.userAgent, Accept: "application/json" }

    if (ifModifiedSince !== null) {
      headers["If-Modified-Since"] = ifModifiedSince
    }

    let response: Response

    try {
      response = await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS) })
    } catch (error) {
      throw new WeatherForecastUnavailableError({ cause: error })
    }

    const expiresAt = parseHttpDate(response.headers.get("expires"))

    if (response.status === NOT_MODIFIED_STATUS) {
      return { status: "NOT_MODIFIED", expiresAt }
    }

    if (!response.ok) {
      throw new WeatherForecastUnavailableError({ cause: new Error(`MET Norway respondeu ${response.status}`) })
    }

    let body: unknown

    try {
      body = await response.json()
    } catch (error) {
      throw new WeatherForecastUnavailableError({ cause: error })
    }

    if (!isRecord(body) || !isRecord(body.properties) || !Array.isArray(body.properties.timeseries)) {
      throw new WeatherForecastUnavailableError({ cause: new Error("Resposta da MET Norway sem timeseries") })
    }

    const hours = body.properties.timeseries
      .map(readHourlyWeather)
      .filter((hour): hour is HourlyWeather => hour !== null)

    return {
      status: "UPDATED",
      expiresAt,
      lastModified: response.headers.get("last-modified"),
      elevationInMeters: readElevation(body),
      hours,
    }
  }
}
