import { toCentimeters } from "./to-centimeters.util"

describe("toCentimeters", () => {
  it("keeps metric values untouched", () => {
    expect(toCentimeters(178, "METRIC")).toBe(178)
  })

  it("converts inches to centimeters", () => {
    expect(toCentimeters(70, "IMPERIAL")).toBeCloseTo(177.8, 10)
  })
})
