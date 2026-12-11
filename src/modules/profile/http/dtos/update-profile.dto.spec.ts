import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateProfileRequestDto } from "./update-profile.dto"

function getInvalidProperties(body: Record<string, unknown>): string[] {
  const dto = plainToInstance(UpdateProfileRequestDto, body)
  return validateSync(dto).map(error => error.property)
}

describe("UpdateProfileRequestDto", () => {
  describe("null handling", () => {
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
    ])("should reject null for %s", field => {
      expect(getInvalidProperties({ [field]: null })).toContain(field)
    })

    it.each([
      "bodyFatPercentage",
      "sweatLevel",
      "weightChangePace",
      "targetDate",
    ])("should accept null for %s", field => {
      expect(getInvalidProperties({ [field]: null })).toEqual([])
    })

    it("should accept an empty body", () => {
      expect(getInvalidProperties({})).toEqual([])
    })
  })
})
