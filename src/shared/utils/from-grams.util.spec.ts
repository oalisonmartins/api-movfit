import { fromGrams } from "./from-grams.util"
import { toGrams } from "./to-grams.util"

describe("fromGrams", () => {
  it("keeps metric values, rounded to two decimals", () => {
    expect(fromGrams(150.456, "METRIC")).toBe(150.46)
  })

  it("converts grams to ounces", () => {
    expect(fromGrams(100, "IMPERIAL")).toBe(3.53)
  })

  it("round-trips imperial values", () => {
    expect(fromGrams(toGrams(5.25, "IMPERIAL"), "IMPERIAL")).toBe(5.25)
  })
})
