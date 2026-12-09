import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateWorkoutPlanRequestDto } from "./update-workout-plan.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateWorkoutPlanRequestDto, body)).map(error => error.property)

describe("UpdateWorkoutPlanRequestDto null handling", () => {
  it.each(["mode"])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })
})
