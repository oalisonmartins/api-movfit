import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateProfileRequestDto } from "./update-profile.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateProfileRequestDto, body)).map(error => error.property)

describe("UpdateProfileRequestDto null handling", () => {
  it.each([
    "height",
    "currentWeight",
    "targetWeight",
    "goal",
    "activityLevel",
    "biologicalSex",
    "unitSystem",
    "birthDate",
    "timezone",
    "language",
    "locale",
  ])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })

  it("rejects the reported case", () => {
    expect(invalidProperties({ height: null, goal: null })).toEqual(expect.arrayContaining(["height", "goal"]))
  })

  it.each([
    "bodyFatPercentage",
    "sweatLevel",
    "weightChangePace",
    "targetDate",
  ])("still accepts null on the nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toEqual([])
  })

  it("accepts an empty body", () => {
    expect(invalidProperties({})).toEqual([])
  })
})
