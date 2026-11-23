import { calculateWeightTrend } from "./calculate-weight-trend.util"

const day = (value: number) => new Date(Date.UTC(2026, 10, value))

describe("calculateWeightTrend", () => {
  it("returns the slope in kg per day", () => {
    const points = [0, 1, 2, 3].map(index => ({ date: day(index + 1), weightInKg: 80 - index * 0.1 }))

    expect(calculateWeightTrend(points)).toBeCloseTo(-0.1, 5)
  })

  it("smooths daily fluctuation", () => {
    const weights = [80, 80.6, 79.8, 80.3, 79.6, 80.1, 79.4]
    const points = weights.map((weightInKg, index) => ({ date: day(index + 1), weightInKg }))

    expect(calculateWeightTrend(points)).toBeLessThan(0)
  })

  it("returns null without two different days", () => {
    expect(calculateWeightTrend([{ date: day(1), weightInKg: 80 }])).toBeNull()
    expect(
      calculateWeightTrend([
        { date: day(1), weightInKg: 80 },
        { date: day(1), weightInKg: 81 },
      ]),
    ).toBeNull()
  })
})
