import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import { MAX_WEIGHT_IN_KG, MIN_WEIGHT_IN_KG } from "../../domain/constants/weight.constant"
import { InvalidWeightError } from "../errors/invalid-weight.error"

interface AssertValidWeightInput {
  weight: number | null | undefined
  unitSystem: UnitSystem
}

export function assertValidWeight({ weight, unitSystem }: AssertValidWeightInput): void {
  if (weight === null || weight === undefined) {
    return
  }

  const weightInKg = toKilograms(weight, unitSystem)

  if (weightInKg < MIN_WEIGHT_IN_KG || weightInKg > MAX_WEIGHT_IN_KG) {
    throw new InvalidWeightError()
  }
}
