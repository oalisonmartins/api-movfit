import { summarizeDailyWeather } from "./summarize-daily-weather.util"

const hour = (iso: string, airTemperatureInCelsius: number, relativeHumidity = 40) => ({
  time: new Date(iso),
  airTemperatureInCelsius,
  relativeHumidity,
})

describe("summarizeDailyWeather", () => {
  it("groups the forecast by local day and keeps the hottest moment", () => {
    // São Paulo (UTC-3): 15h UTC = 12h local, 17h UTC = 14h local
    const summaries = summarizeDailyWeather({
      timezone: "America/Sao_Paulo",
      hours: [hour("2026-11-22T15:00:00Z", 29), hour("2026-11-22T17:00:00Z", 32, 50), hour("2026-11-22T20:00:00Z", 30)],
    })

    expect(summaries).toEqual([
      {
        date: new Date("2026-11-22T00:00:00.000Z"),
        timezone: "America/Sao_Paulo",
        maxTemperatureInCelsius: 32,
        maxApparentTemperatureInCelsius: expect.any(Number),
        relativeHumidityAtMax: 50,
      },
    ])
    expect(summaries[0].maxApparentTemperatureInCelsius).toBeGreaterThanOrEqual(32)
  })

  it("skips days without forecast for the afternoon peak", () => {
    expect(summarizeDailyWeather({ timezone: "America/Sao_Paulo", hours: [hour("2026-11-22T23:00:00Z", 24)] })).toEqual(
      [],
    )
  })
})
