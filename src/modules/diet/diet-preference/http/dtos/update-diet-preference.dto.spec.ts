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
