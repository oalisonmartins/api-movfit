import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateDietRequestDto } from "./update-diet.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateDietRequestDto, body)).map(error => error.property)

describe("UpdateDietRequestDto null handling", () => {
  it.each(["name"])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })
})
