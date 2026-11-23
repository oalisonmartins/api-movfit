export interface FindDailyClimateInput {
  gridKey: string
  timezone: string
  date: Date
}

export interface DailyClimate {
  maxApparentTemperatureInCelsius: number
  relativeHumidityAtMax: number
  elevationInMeters: number | null
}
