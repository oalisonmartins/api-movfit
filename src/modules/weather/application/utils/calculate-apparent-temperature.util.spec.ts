import { calculateApparentTemperature } from "./calculate-apparent-temperature.util"

describe("calculateApparentTemperature", () => {
  it("is close to the air temperature on mild days", () => {
    expect(calculateApparentTemperature(20, 50)).toBeCloseTo(20, 0)
  })

  it("rises with humidity in the heat (NOAA heat index)", () => {
    // 32 °C (89,6 °F) com 70% de umidade ≈ 105 °F ≈ 40,7 °C na tabela da NOAA
    expect(calculateApparentTemperature(32, 70)).toBeCloseTo(40.7, 0)
    expect(calculateApparentTemperature(32, 70)).toBeGreaterThan(calculateApparentTemperature(32, 30))
  })
})
