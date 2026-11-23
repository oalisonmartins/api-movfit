import { resolveClimateHydrationAdjustment } from "./resolve-climate-hydration-adjustment.util"

describe("resolveClimateHydrationAdjustment", () => {
  it("adds nothing on mild days", () => {
    expect(
      resolveClimateHydrationAdjustment({
        maxApparentTemperatureInCelsius: 22,
        relativeHumidityAtMax: 80,
        elevationInMeters: 800,
      }),
    ).toBe(0)
  })

  it("adds water in steps by the apparent temperature", () => {
    const at = (maxApparentTemperatureInCelsius: number) =>
      resolveClimateHydrationAdjustment({
        maxApparentTemperatureInCelsius,
        relativeHumidityAtMax: 40,
        elevationInMeters: 0,
      })

    expect(at(26)).toBe(250)
    expect(at(31)).toBe(500)
    expect(at(38)).toBe(750)
  })

  it("adds humid heat and high altitude, up to 1 L", () => {
    expect(
      resolveClimateHydrationAdjustment({
        maxApparentTemperatureInCelsius: 28,
        relativeHumidityAtMax: 75,
        elevationInMeters: 0,
      }),
    ).toBe(500)
    expect(
      resolveClimateHydrationAdjustment({
        maxApparentTemperatureInCelsius: 36,
        relativeHumidityAtMax: 75,
        elevationInMeters: 3000,
      }),
    ).toBe(1000)
  })
})
