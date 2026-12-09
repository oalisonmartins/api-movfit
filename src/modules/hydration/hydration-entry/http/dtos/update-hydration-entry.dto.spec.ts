import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateHydrationEntryRequestDto } from "./update-hydration-entry.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateHydrationEntryRequestDto, body)).map(error => error.property)

describe("UpdateHydrationEntryRequestDto null handling", () => {
  it.each(["amount", "consumedAt"])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })
})
