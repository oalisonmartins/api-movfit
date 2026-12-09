import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateMacroTargetSettingsRequestDto } from "./update-macro-target-settings.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateMacroTargetSettingsRequestDto, body)).map(error => error.property)

describe("UpdateMacroTargetSettingsRequestDto null handling", () => {
  it.each([
    "allowsEvolutionSuggestions",
    "usesTrainingDayTargets",
  ])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })
})
