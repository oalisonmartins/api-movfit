import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { CreateDietPreferenceRequestDto } from "./create-diet-preferences.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(CreateDietPreferenceRequestDto, body)).map(error => error.property)

const valid = { dietType: "STANDARD", mealsPerDay: 4 }
const labels = (count: number, length = 10) => Array.from({ length: count }, () => "x".repeat(length))

describe("CreateDietPreferenceRequestDto limits", () => {
  it("accepts realistic and boundary payloads", () => {
    expect(invalidProperties({ ...valid, allergies: ["gluten"], restrictions: labels(30, 60) })).toEqual([])
    expect(invalidProperties({ ...valid, mealsPerDay: 1 })).toEqual([])
    expect(invalidProperties({ ...valid, mealsPerDay: 12 })).toEqual([])
  })

  it.each([
    ["mealsPerDay", { mealsPerDay: 0 }],
    ["mealsPerDay", { mealsPerDay: 13 }],
    ["allergies", { allergies: labels(31) }],
    ["allergies", { allergies: labels(1, 61) }],
    ["restrictions", { restrictions: labels(31) }],
    ["restrictions", { restrictions: labels(1, 61) }],
  ])("rejects %s outside the limits", (field, change) => {
    expect(invalidProperties({ ...valid, ...change })).toContain(field)
  })
})
