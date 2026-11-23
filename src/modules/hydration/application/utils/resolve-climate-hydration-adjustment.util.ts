const APPARENT_TEMPERATURE_STEPS: { minCelsius: number; extraInMl: number }[] = [
  { minCelsius: 35, extraInMl: 750 },
  { minCelsius: 30, extraInMl: 500 },
  { minCelsius: 25, extraInMl: 250 },
]

const HUMID_HEAT = { minRelativeHumidity: 70, minApparentCelsius: 27, extraInMl: 250 }
const HIGH_ALTITUDE = { minElevationInMeters: 2500, extraInMl: 500 }
const MAX_CLIMATE_ADJUSTMENT_IN_ML = 1000

interface ResolveClimateHydrationAdjustmentInput {
  maxApparentTemperatureInCelsius: number
  relativeHumidityAtMax: number
  elevationInMeters: number | null
}

/**
 * Acréscimo de água pelo clima do dia, em degraus (para a meta não oscilar a cada décimo de grau): sensação
 * térmica máxima, calor úmido e altitude, com teto de 1 L. Valores heurísticos, sem uma referência única.
 */
export const resolveClimateHydrationAdjustment = ({
  maxApparentTemperatureInCelsius,
  relativeHumidityAtMax,
  elevationInMeters,
}: ResolveClimateHydrationAdjustmentInput): number => {
  const heatExtra =
    APPARENT_TEMPERATURE_STEPS.find(({ minCelsius }) => maxApparentTemperatureInCelsius >= minCelsius)?.extraInMl ?? 0

  const isHumidHeat =
    relativeHumidityAtMax >= HUMID_HEAT.minRelativeHumidity &&
    maxApparentTemperatureInCelsius >= HUMID_HEAT.minApparentCelsius
  const humidityExtra = isHumidHeat ? HUMID_HEAT.extraInMl : 0

  const altitudeExtra =
    elevationInMeters !== null && elevationInMeters >= HIGH_ALTITUDE.minElevationInMeters ? HIGH_ALTITUDE.extraInMl : 0

  return Math.min(heatExtra + humidityExtra + altitudeExtra, MAX_CLIMATE_ADJUSTMENT_IN_ML)
}
