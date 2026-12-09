import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { CreateWorkoutPreferenceRequestDto } from "./create-workout-preference.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(CreateWorkoutPreferenceRequestDto, body)).map(error => error.property)

describe("CreateWorkoutPreferenceRequestDto limits", () => {
  it("rejects a negative availableTimePerDayInSeconds", () => {
    expect(invalidProperties({ availableTimePerDayInSeconds: -1 })).toContain("availableTimePerDayInSeconds")
  })

  it.each([0, 3600, 86400])("accepts availableTimePerDayInSeconds %i", seconds => {
    expect(invalidProperties({ availableTimePerDayInSeconds: seconds })).not.toContain("availableTimePerDayInSeconds")
  })
})
