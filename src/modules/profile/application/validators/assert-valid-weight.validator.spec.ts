import { InvalidWeightError } from "../errors/invalid-weight.error"
import { assertValidWeight } from "./assert-valid-weight.validator"

describe("assertValidWeight", () => {
  it("accepts weights from 20 to 500 kg and empty values", () => {
    expect(() => assertValidWeight({ weight: 20, unitSystem: "METRIC" })).not.toThrow()
    expect(() => assertValidWeight({ weight: 500, unitSystem: "METRIC" })).not.toThrow()
    expect(() => assertValidWeight({ weight: undefined, unitSystem: "METRIC" })).not.toThrow()
  })

  it("rejects weights outside the range", () => {
    for (const weight of [-50, 0, 19.9, 500.1]) {
      expect(() => assertValidWeight({ weight, unitSystem: "METRIC" })).toThrow(InvalidWeightError)
    }
  })

  it("converts pounds before checking", () => {
    expect(() => assertValidWeight({ weight: 1000, unitSystem: "IMPERIAL" })).not.toThrow()
    expect(() => assertValidWeight({ weight: 1200, unitSystem: "IMPERIAL" })).toThrow(InvalidWeightError)
    expect(() => assertValidWeight({ weight: 40, unitSystem: "IMPERIAL" })).toThrow(InvalidWeightError)
  })
})
