import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { toCentimeters } from "src/shared/utils/to-centimeters.util"
import { MAX_HEIGHT_IN_CM, MIN_HEIGHT_IN_CM } from "../../domain/constants/height.constant"
import { InvalidHeightError } from "../errors/invalid-height.error"

interface AssertValidHeightInput {
  height: number | null | undefined
  unitSystem: UnitSystem
}

export function assertValidHeight({ height, unitSystem }: AssertValidHeightInput): void {
  if (height === null || height === undefined) {
    return
  }

  const heightInCm = toCentimeters(height, unitSystem)

  if (heightInCm < MIN_HEIGHT_IN_CM || heightInCm > MAX_HEIGHT_IN_CM) {
    throw new InvalidHeightError()
  }
}
