import { toMilliliters } from "./to-milliliters.util"

describe("toMilliliters", () => {
  it("keeps metric values untouched", () => {
    expect(toMilliliters(500, "METRIC")).toBe(500)
  })

  it("converts US fluid ounces to milliliters", () => {
    expect(toMilliliters(8, "IMPERIAL")).toBeCloseTo(236.588, 3)
  })
})
