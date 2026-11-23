import { InvalidTargetDateError } from "../errors/invalid-target-date.error"
import { assertValidTargetDate } from "./assert-valid-target-date.validator"

const today = new Date("2026-11-22T00:00:00.000Z")

describe("assertValidTargetDate", () => {
  it("accepts an empty or future date", () => {
    expect(() => assertValidTargetDate({ targetDate: null, today })).not.toThrow()
    expect(() => assertValidTargetDate({ targetDate: new Date("2027-03-01T00:00:00.000Z"), today })).not.toThrow()
  })

  it("rejects today, past dates and dates too far away", () => {
    expect(() => assertValidTargetDate({ targetDate: today, today })).toThrow(InvalidTargetDateError)
    expect(() => assertValidTargetDate({ targetDate: new Date("2026-01-01T00:00:00.000Z"), today })).toThrow(
      InvalidTargetDateError,
    )
    expect(() => assertValidTargetDate({ targetDate: new Date("2029-01-01T00:00:00.000Z"), today })).toThrow(
      InvalidTargetDateError,
    )
  })
})
