import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateWorkoutPreferenceRequestDto } from "./update-workout-preference.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateWorkoutPreferenceRequestDto, body)).map(error => error.property)

describe("UpdateWorkoutPreferenceRequestDto null handling", () => {
  it.each([
    "experienceLevel",
    "sessionsDuration",
    "availableWeekDays",
    "emphasizedMuscles",
  ])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })

  it.each(["trainingStyle", "weeklyCardioMinutes"])("still accepts null on the nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).not.toContain(field)
  })
})
