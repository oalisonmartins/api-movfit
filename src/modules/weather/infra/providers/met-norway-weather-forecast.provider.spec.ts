import { ConfigService } from "@nestjs/config"
import { WeatherForecastUnavailableError } from "../../application/errors/weather-forecast-unavailable.error"
import { MetNorwayWeatherForecastProvider } from "./met-norway-weather-forecast.provider"

const createProvider = (userAgent?: string) =>
  new MetNorwayWeatherForecastProvider({ get: () => userAgent } as unknown as ConfigService)

const forecastBody = {
  geometry: { type: "Point", coordinates: [-46.6, -23.6, 760] },
  properties: {
    timeseries: [
      {
        time: "2026-11-22T15:00:00Z",
        data: { instant: { details: { air_temperature: 31.2, relative_humidity: 55 } } },
      },
      { time: "2026-11-22T16:00:00Z", data: { instant: { details: { air_temperature: 30.1 } } } },
    ],
  },
}

describe("MetNorwayWeatherForecastProvider", () => {
  const fetchMock = jest.fn()

  beforeEach(() => {
    fetchMock.mockReset()
    global.fetch = fetchMock
  })

  it("is disabled without a User-Agent", async () => {
    const provider = createProvider()

    expect(provider.isConfigured()).toBe(false)
    await expect(provider.fetchForecast({ latitude: 0, longitude: 0, ifModifiedSince: null })).rejects.toBeInstanceOf(
      WeatherForecastUnavailableError,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("parses the hourly forecast, elevation and cache headers", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(forecastBody), {
        status: 200,
        headers: { Expires: "Sun, 22 Nov 2026 16:00:00 GMT", "Last-Modified": "Sun, 22 Nov 2026 15:10:00 GMT" },
      }),
    )

    const result = await createProvider("MovfitApp/1.0 contato@exemplo.com").fetchForecast({
      latitude: -23.6,
      longitude: -46.6,
      ifModifiedSince: "Sun, 22 Nov 2026 14:00:00 GMT",
    })

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toBe("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-23.6000&lon=-46.6000")
    expect(init.headers).toMatchObject({
      "User-Agent": "MovfitApp/1.0 contato@exemplo.com",
      "If-Modified-Since": "Sun, 22 Nov 2026 14:00:00 GMT",
    })
    expect(result).toEqual({
      status: "UPDATED",
      expiresAt: new Date("2026-11-22T16:00:00.000Z"),
      lastModified: "Sun, 22 Nov 2026 15:10:00 GMT",
      elevationInMeters: 760,
      hours: [{ time: new Date("2026-11-22T15:00:00.000Z"), airTemperatureInCelsius: 31.2, relativeHumidity: 55 }],
    })
  })

  it("reports not modified responses", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 304 }))

    await expect(
      createProvider("MovfitApp/1.0").fetchForecast({ latitude: 0, longitude: 0, ifModifiedSince: "x" }),
    ).resolves.toEqual({ status: "NOT_MODIFIED", expiresAt: null })
  })

  it("fails on HTTP errors and network failures", async () => {
    const provider = createProvider("MovfitApp/1.0")

    fetchMock.mockResolvedValueOnce(new Response("", { status: 429 }))
    await expect(provider.fetchForecast({ latitude: 0, longitude: 0, ifModifiedSince: null })).rejects.toBeInstanceOf(
      WeatherForecastUnavailableError,
    )

    fetchMock.mockRejectedValueOnce(new Error("timeout"))
    await expect(provider.fetchForecast({ latitude: 0, longitude: 0, ifModifiedSince: null })).rejects.toBeInstanceOf(
      WeatherForecastUnavailableError,
    )
  })
})
