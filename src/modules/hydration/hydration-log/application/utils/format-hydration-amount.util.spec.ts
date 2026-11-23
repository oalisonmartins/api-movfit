import { formatHydrationAmount } from "./format-hydration-amount.util"

describe("formatHydrationAmount", () => {
  it("formats liters with the decimal separator of the language", () => {
    expect(formatHydrationAmount({ amountInMl: 2830, unitSystem: "METRIC", language: "pt" })).toBe("2,8 L")
    expect(formatHydrationAmount({ amountInMl: 2830, unitSystem: "METRIC", language: "en" })).toBe("2.8 L")
  })

  it("formats fluid ounces in the imperial system", () => {
    expect(formatHydrationAmount({ amountInMl: 2830, unitSystem: "IMPERIAL", language: "en" })).toBe("96 fl oz")
  })
})
