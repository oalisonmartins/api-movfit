import { tz } from "@date-fns/tz"
import { getHours } from "date-fns"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import type { HourlyWeather } from "../../domain/contracts/types/weather-forecast.type"
import type { DailyWeatherSummary } from "../types/daily-weather-summary.type"
import { calculateApparentTemperature } from "./calculate-apparent-temperature.util"

/** Horário de pico do calor (local). Dias sem previsão nessa janela ficam de fora, para não subestimar a máxima. */
const PEAK_START_HOUR = 13
const PEAK_END_HOUR = 16

interface SummarizeDailyWeatherInput {
  hours: HourlyWeather[]
  timezone: string
}

/** Resume a previsão horária por dia local: temperatura máxima, sensação térmica máxima e a umidade nesse momento. */
export const summarizeDailyWeather = ({ hours, timezone }: SummarizeDailyWeatherInput): DailyWeatherSummary[] => {
  const hoursByDay = new Map<number, HourlyWeather[]>()

  for (const hour of hours) {
    const day = toCalendarDayInTimezone({ date: hour.time, timezone }).getTime()
    hoursByDay.set(day, [...(hoursByDay.get(day) ?? []), hour])
  }

  return [...hoursByDay.entries()].flatMap(([day, dayHours]) => {
    const coversPeak = dayHours.some(hour => {
      const localHour = getHours(hour.time, { in: tz(timezone) })
      return localHour >= PEAK_START_HOUR && localHour <= PEAK_END_HOUR
    })

    if (!coversPeak) return []

    const withApparent = dayHours.map(hour => ({
      ...hour,
      apparentTemperatureInCelsius: calculateApparentTemperature(hour.airTemperatureInCelsius, hour.relativeHumidity),
    }))

    const hottest = withApparent.reduce((max, hour) =>
      hour.apparentTemperatureInCelsius > max.apparentTemperatureInCelsius ? hour : max,
    )

    return [
      {
        date: new Date(day),
        timezone,
        maxTemperatureInCelsius: Math.max(...dayHours.map(hour => hour.airTemperatureInCelsius)),
        maxApparentTemperatureInCelsius: Math.round(hottest.apparentTemperatureInCelsius * 10) / 10,
        relativeHumidityAtMax: hottest.relativeHumidity,
      },
    ]
  })
}
