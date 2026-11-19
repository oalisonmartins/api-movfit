import { roundToDecimals } from "./round-to-decimals.util"

describe("roundToDecimals", () => {
  it("rounds to the given number of decimals", () => {
    expect(roundToDecimals({ value: 1.23456, decimals: 2 })).toBe(1.23)
    expect(roundToDecimals({ value: 1.25, decimals: 1 })).toBe(1.3)
    expect(roundToDecimals({ value: 7.6, decimals: 0 })).toBe(8)
  })
})
