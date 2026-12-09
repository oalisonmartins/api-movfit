import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateDietPreferenceRequestDto } from "./update-diet-preference.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateDietPreferenceRequestDto, body)).map(error => error.property)

describe("UpdateDietPreferenceRequestDto null handling", () => {
  it.each([
    "allergies",
    "dietType",
    "mealsPerDay",
    "restrictions",
  ])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })
})

describe("UpdateDietPreferenceRequestDto limits", () => {
  it.each([
    ["mealsPerDay", { mealsPerDay: 13 }],
    ["allergies", { allergies: Array.from({ length: 31 }, () => "x") }],
    ["restrictions", { restrictions: ["x".repeat(61)] }],
  ])("rejects %s over the limit", (field, body) => {
    expect(invalidProperties(body)).toContain(field)
  })

  it("accepts the boundaries", () => {
    expect(invalidProperties({ mealsPerDay: 12, allergies: Array.from({ length: 30 }, () => "x".repeat(60)) })).toEqual(
      [],
    )
  })
})
