import { InvalidHydrationEntryError } from "../errors/invalid-hydration-entry.error"
import { assertValidHydrationEntry } from "./assert-valid-hydration-entry.validator"

const NOW = new Date("2026-11-23T18:00:00.000Z")
const FIVE_MINUTES_IN_MS = 5 * 60 * 1000

describe("assertValidHydrationEntry", () => {
  beforeEach(() => jest.useFakeTimers({ now: NOW }))
  afterEach(() => jest.useRealTimers())

  it.each([
    ["the minimum amount", 1, NOW],
    ["the maximum amount", 5000, NOW],
    ["a time 5 minutes ahead", 300, new Date(NOW.getTime() + FIVE_MINUTES_IN_MS)],
    ["a time in the past", 300, new Date("2026-01-01T00:00:00.000Z")],
  ])("accepts %s", (_label, amountInMl, consumedAt) => {
    expect(() => assertValidHydrationEntry({ amountInMl, consumedAt })).not.toThrow()
  })

  it.each([
    ["zero ml", 0, NOW],
    ["more than 5000 ml", 5001, NOW],
    ["a time over 5 minutes ahead", 300, new Date(NOW.getTime() + FIVE_MINUTES_IN_MS + 1)],
  ])("rejects %s", (_label, amountInMl, consumedAt) => {
    expect(() => assertValidHydrationEntry({ amountInMl, consumedAt })).toThrow(InvalidHydrationEntryError)
  })

  it("ignores an amount that was not informed", () => {
    expect(() => assertValidHydrationEntry({ consumedAt: NOW })).not.toThrow()
  })
})
