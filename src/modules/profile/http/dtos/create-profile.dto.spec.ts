import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { CreateProfileRequestDto } from "./create-profile.dto"

function getInvalidProperties(body: Record<string, unknown>): string[] {
  const dto = plainToInstance(CreateProfileRequestDto, body)
  return validateSync(dto).map(error => error.property)
}

describe("CreateProfileRequestDto", () => {
  describe("optional fields", () => {
    const fields = ["targetWeight", "bodyFatPercentage", "sweatLevel", "weightChangePace", "targetDate"]

    it.each(fields)("should reject null for %s", field => {
      expect(getInvalidProperties({ [field]: null })).toContain(field)
    })

    it.each(fields)("should accept the absence of %s", field => {
      expect(getInvalidProperties({})).not.toContain(field)
    })
  })
})
