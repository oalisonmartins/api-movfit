import { DuplicatedMealNameError } from "../errors/duplicated-meal-name.error"
import { assertUniqueMealNames } from "./assert-unique-meal-names.validator"

describe("assertUniqueMealNames", () => {
  it("rejects two meals with the same name at different times", () => {
    expect(() => assertUniqueMealNames([{ name: "Almoço" }, { name: "Almoço" }])).toThrow(DuplicatedMealNameError)
  })

  it("ignores case and surrounding spaces", () => {
    expect(() => assertUniqueMealNames([{ name: "Almoço" }, { name: " almoço " }])).toThrow(DuplicatedMealNameError)
  })

  it("accepts distinct names", () => {
    expect(() => assertUniqueMealNames([{ name: "Almoço" }, { name: "Jantar" }])).not.toThrow()
  })
})
