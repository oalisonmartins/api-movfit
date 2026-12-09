import { calculateApparentTemperature } from "./calculate-apparent-temperature.util"

describe("calculateApparentTemperature", () => {
  it("is close to the air temperature on mild days", () => {
    expect(calculateApparentTemperature(20, 50)).toBeCloseTo(20, 0)
  })

  it("rises with humidity in the heat (NOAA heat index)", () => {
    expect(calculateApparentTemperature(32, 70)).toBeCloseTo(40.7, 0)
    expect(calculateApparentTemperature(32, 70)).toBeGreaterThan(calculateApparentTemperature(32, 30))
  })

  it.each([
    [40, 10],
    [35, 20],
    [30, 30],
  ])("is never below the air temperature in dry heat (%s °C, %s%%)", (air, humidity) => {
    expect(calculateApparentTemperature(air, humidity)).toBeGreaterThanOrEqual(air)
  })
})
