import { WeatherForecastProvider } from "../../domain/contracts/weather-forecast-provider.contract"
import { WeatherRepository } from "../../domain/repositories/weather.repository"
import { RefreshWeatherForecastsUseCase } from "./refresh-weather-forecasts.use-case"

describe("RefreshWeatherForecastsUseCase", () => {
  const weatherRepository = {
    findActiveLocations: jest.fn(),
    findGridCells: jest.fn(),
    saveForecast: jest.fn(),
    markNotModified: jest.fn(),
    deleteSummariesBefore: jest.fn(),
  }
  const weatherForecastProvider = { isConfigured: jest.fn(), fetchForecast: jest.fn() }
  const sut = new RefreshWeatherForecastsUseCase(
    weatherRepository as unknown as WeatherRepository,
    weatherForecastProvider as unknown as WeatherForecastProvider,
  )

  const now = new Date("2026-11-22T15:00:00.000Z")
  const hours = [{ time: new Date("2026-11-22T17:00:00.000Z"), airTemperatureInCelsius: 31, relativeHumidity: 40 }]

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now })
    weatherForecastProvider.isConfigured.mockReturnValue(true)
    weatherRepository.findGridCells.mockResolvedValue([])
    weatherForecastProvider.fetchForecast.mockResolvedValue({
      status: "UPDATED",
      expiresAt: null,
      lastModified: "lm",
      elevationInMeters: 760,
      hours,
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("does nothing without a configured provider", async () => {
    weatherForecastProvider.isConfigured.mockReturnValue(false)

    await sut.execute()

    expect(weatherRepository.findActiveLocations).not.toHaveBeenCalled()
  })

  it("fetches each area once for every timezone in it", async () => {
    weatherRepository.findActiveLocations.mockResolvedValue([
      { latitude: -23.6, longitude: -46.6, timezone: "America/Sao_Paulo" },
      { latitude: -23.6, longitude: -46.6, timezone: "America/Bahia" },
    ])

    await sut.execute()

    expect(weatherForecastProvider.fetchForecast).toHaveBeenCalledTimes(1)
    expect(weatherRepository.saveForecast).toHaveBeenCalledWith(
      expect.objectContaining({
        gridKey: "-23.6:-46.6",
        elevationInMeters: 760,
        fetchedAt: now,
        summaries: [
          expect.objectContaining({ timezone: "America/Sao_Paulo" }),
          expect.objectContaining({ timezone: "America/Bahia" }),
        ],
      }),
    )
  })

  it("respects the cache of recently fetched areas", async () => {
    weatherRepository.findActiveLocations.mockResolvedValue([
      { latitude: -23.6, longitude: -46.6, timezone: "America/Sao_Paulo" },
    ])
    weatherRepository.findGridCells.mockResolvedValue([
      {
        gridKey: "-23.6:-46.6",
        latitude: -23.6,
        longitude: -46.6,
        elevationInMeters: 760,
        lastModified: "lm",
        expiresAt: null,
        fetchedAt: new Date("2026-11-22T12:00:00.000Z"),
      },
    ])

    await sut.execute()

    expect(weatherForecastProvider.fetchForecast).not.toHaveBeenCalled()
  })

  it("only touches the cache when the forecast did not change", async () => {
    weatherRepository.findActiveLocations.mockResolvedValue([
      { latitude: -23.6, longitude: -46.6, timezone: "America/Sao_Paulo" },
    ])
    weatherRepository.findGridCells.mockResolvedValue([
      {
        gridKey: "-23.6:-46.6",
        latitude: -23.6,
        longitude: -46.6,
        elevationInMeters: 760,
        lastModified: "lm",
        expiresAt: new Date("2026-11-22T08:00:00.000Z"),
        fetchedAt: new Date("2026-11-22T07:00:00.000Z"),
      },
    ])
    weatherForecastProvider.fetchForecast.mockResolvedValue({ status: "NOT_MODIFIED", expiresAt: null })

    await sut.execute()

    expect(weatherForecastProvider.fetchForecast).toHaveBeenCalledWith(
      expect.objectContaining({ ifModifiedSince: "lm" }),
    )
    expect(weatherRepository.markNotModified).toHaveBeenCalledWith({
      gridKey: "-23.6:-46.6",
      expiresAt: null,
      fetchedAt: now,
    })
    expect(weatherRepository.saveForecast).not.toHaveBeenCalled()
  })

  it("keeps going when one area fails", async () => {
    weatherRepository.findActiveLocations.mockResolvedValue([
      { latitude: -23.6, longitude: -46.6, timezone: "America/Sao_Paulo" },
      { latitude: -22.9, longitude: -43.2, timezone: "America/Sao_Paulo" },
    ])
    weatherForecastProvider.fetchForecast.mockRejectedValueOnce(new Error("timeout"))

    await sut.execute()

    expect(weatherRepository.saveForecast).toHaveBeenCalledTimes(1)
    expect(weatherRepository.deleteSummariesBefore).toHaveBeenCalled()
  })
})
