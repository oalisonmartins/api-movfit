import { toKilograms } from "./to-kilograms.util"

describe("toKilograms", () => {
  it("keeps metric values untouched", () => {
    expect(toKilograms(80.5, "METRIC")).toBe(80.5)
  })

  it("converts pounds to kilograms", () => {
    expect(toKilograms(180, "IMPERIAL")).toBeCloseTo(81.6466266, 6)
  })
})
