/** Área de clima com quem a usa, agrupada por fuso (o resumo diário depende do dia local). */
export interface ActiveWeatherLocation {
  latitude: number
  longitude: number
  timezone: string
}
