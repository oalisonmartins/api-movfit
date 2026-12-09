import { InvalidDateRangeError } from "src/shared/errors/invalid-date-range.error"
import { resolveBoundedDateRange } from "./resolve-bounded-date-range.util"

const today = new Date("2026-11-20T00:00:00.000Z")

describe("resolveBoundedDateRange", () => {
  it("defaults to the 366 days ending today", () => {
    expect(resolveBoundedDateRange({ today })).toEqual({
      from: new Date("2025-11-20T00:00:00.000Z"),
      to: today,
    })
  })

  it("keeps a given range of exactly 366 days", () => {
    expect(resolveBoundedDateRange({ from: new Date("2025-11-20"), to: new Date("2026-11-20"), today })).toEqual({
      from: new Date("2025-11-20T00:00:00.000Z"),
      to: today,
    })
  })

  it.each([
    ["367 days", new Date("2025-11-19"), new Date("2026-11-20")],
    ["an inverted range", new Date("2026-11-20"), new Date("2026-11-19")],
    ["a start too old without an end", new Date("2025-01-01"), undefined],
  ])("rejects %s", (_label, from, to) => {
    expect(() => resolveBoundedDateRange({ from, to, today })).toThrow(InvalidDateRangeError)
  })
})
