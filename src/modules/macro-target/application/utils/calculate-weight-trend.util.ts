const DAY_IN_MS = 24 * 60 * 60 * 1000

interface WeightPoint {
  date: Date
  weightInKg: number
}

/**
 * Tendência do peso (kg por dia) pela reta de mínimos quadrados, que dilui a oscilação diária (água, sal, intestino)
 * melhor que comparar duas pesagens. Com menos de duas datas diferentes, devolve `null`.
 */
export const calculateWeightTrend = (points: WeightPoint[]): number | null => {
  if (points.length < 2) return null

  const origin = points[0].date.getTime()
  const xs = points.map(point => (point.date.getTime() - origin) / DAY_IN_MS)
  const ys = points.map(point => point.weightInKg)

  const meanX = xs.reduce((sum, x) => sum + x, 0) / xs.length
  const meanY = ys.reduce((sum, y) => sum + y, 0) / ys.length

  const covariance = xs.reduce((sum, x, index) => sum + (x - meanX) * (ys[index] - meanY), 0)
  const variance = xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0)

  return variance === 0 ? null : covariance / variance
}
