import { InvalidBirthDateError } from "../errors/invalid-birth-date.error"
import { assertValidBirthDate } from "./assert-valid-birth-date.validator"

const today = new Date("2026-11-22T00:00:00.000Z")

describe("assertValidBirthDate", () => {
  it("accepts ages from 10 to 120 and an absent date", () => {
    expect(() => assertValidBirthDate({ birthDate: new Date("1995-05-10T00:00:00.000Z"), today })).not.toThrow()
    expect(() => assertValidBirthDate({ birthDate: new Date("2016-11-22T00:00:00.000Z"), today })).not.toThrow()
    expect(() => assertValidBirthDate({ birthDate: undefined, today })).not.toThrow()
  })

  it("rejects future dates and ages outside 10-120", () => {
    for (const birthDate of ["2090-01-01", "2026-11-23", "2020-01-01", "1900-01-01"]) {
      expect(() => assertValidBirthDate({ birthDate: new Date(birthDate), today })).toThrow(InvalidBirthDateError)
    }
  })
})
