import { fromCentimeters } from "./from-centimeters.util"
import { toCentimeters } from "./to-centimeters.util"

describe("fromCentimeters", () => {
  it("keeps metric values, rounded to two decimals", () => {
    expect(fromCentimeters(90.123, "METRIC")).toBe(90.12)
  })

  it("converts centimeters to inches", () => {
    expect(fromCentimeters(100, "IMPERIAL")).toBe(39.37)
  })

  it("round-trips imperial values", () => {
    expect(fromCentimeters(toCentimeters(32.75, "IMPERIAL"), "IMPERIAL")).toBe(32.75)
  })
})
