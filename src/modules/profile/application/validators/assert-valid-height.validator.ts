import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { toCentimeters } from "src/shared/utils/to-centimeters.util"
import { InvalidHeightError } from "../errors/invalid-height.error"

const MIN_HEIGHT_IN_CM = 50
const MAX_HEIGHT_IN_CM = 280

interface AssertValidHeightInput {
  height: number | null | undefined
  unitSystem: UnitSystem
}

/** A altura, convertida para cm conforme o sistema de unidades, fica entre 50 e 280 cm. */
export const assertValidHeight = ({ height, unitSystem }: AssertValidHeightInput): void => {
  if (height === null || height === undefined) return

  const heightInCm = toCentimeters(height, unitSystem)

  if (heightInCm < MIN_HEIGHT_IN_CM || heightInCm > MAX_HEIGHT_IN_CM) throw new InvalidHeightError()
}
