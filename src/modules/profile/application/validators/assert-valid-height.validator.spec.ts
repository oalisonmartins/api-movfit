import { InvalidHeightError } from "../errors/invalid-height.error"
import { assertValidHeight } from "./assert-valid-height.validator"

describe("assertValidHeight", () => {
  it("accepts heights from 50 to 280 cm and empty values", () => {
    expect(() => assertValidHeight({ height: 50, unitSystem: "METRIC" })).not.toThrow()
    expect(() => assertValidHeight({ height: 280, unitSystem: "METRIC" })).not.toThrow()
    expect(() => assertValidHeight({ height: undefined, unitSystem: "METRIC" })).not.toThrow()
  })

  it("rejects heights outside the range", () => {
    for (const height of [0, -170, 49, 281]) {
      expect(() => assertValidHeight({ height, unitSystem: "METRIC" })).toThrow(InvalidHeightError)
    }
  })

  it("converts inches before checking", () => {
    expect(() => assertValidHeight({ height: 70, unitSystem: "IMPERIAL" })).not.toThrow()
    expect(() => assertValidHeight({ height: 170, unitSystem: "IMPERIAL" })).toThrow(InvalidHeightError)
  })
})
