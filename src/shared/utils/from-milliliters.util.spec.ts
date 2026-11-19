import { fromMilliliters } from "./from-milliliters.util"

describe("fromMilliliters", () => {
  it("keeps metric values", () => {
    expect(fromMilliliters(2500, "METRIC")).toBe(2500)
  })

  it("converts milliliters to US fluid ounces with one decimal", () => {
    expect(fromMilliliters(1000, "IMPERIAL")).toBe(33.8)
  })

  it("recovers a fluid ounce amount persisted as whole milliliters", () => {
    expect(fromMilliliters(Math.round(8 * 29.5735295625), "IMPERIAL")).toBe(8)
  })
})
