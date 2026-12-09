interface ToWeatherGridKeyInput {
  latitude: number
  longitude: number
}

export const toWeatherGridKey = ({ latitude, longitude }: ToWeatherGridKeyInput): string =>
  `${latitude.toFixed(1)}:${longitude.toFixed(1)}`
