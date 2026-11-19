import { toGrams } from "./to-grams.util"

describe("toGrams", () => {
  it("keeps metric values untouched", () => {
    expect(toGrams(150, "METRIC")).toBe(150)
  })

  it("converts avoirdupois ounces to grams", () => {
    expect(toGrams(4, "IMPERIAL")).toBeCloseTo(113.3981, 4)
  })
})
