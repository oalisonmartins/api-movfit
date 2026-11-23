interface ToWeatherGridKeyInput {
  latitude: number
  longitude: number
}

/** Chave da área de clima: coordenadas já arredondadas em 0,1°, no formato "lat:lon". */
export const toWeatherGridKey = ({ latitude, longitude }: ToWeatherGridKeyInput): string =>
  `${latitude.toFixed(1)}:${longitude.toFixed(1)}`
