import { fromKilograms } from "./from-kilograms.util"
import { toKilograms } from "./to-kilograms.util"

describe("fromKilograms", () => {
  it("keeps metric values, rounded to two decimals", () => {
    expect(fromKilograms(80.456, "METRIC")).toBe(80.46)
  })

  it("converts kilograms to pounds", () => {
    expect(fromKilograms(100, "IMPERIAL")).toBe(220.46)
  })

  it("round-trips imperial values", () => {
    expect(fromKilograms(toKilograms(180.25, "IMPERIAL"), "IMPERIAL")).toBe(180.25)
  })
})
