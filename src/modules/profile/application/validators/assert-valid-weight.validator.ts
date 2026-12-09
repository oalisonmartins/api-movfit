import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { toKilograms } from "src/shared/utils/to-kilograms.util"
import { InvalidWeightError } from "../errors/invalid-weight.error"

const MIN_WEIGHT_IN_KG = 20
const MAX_WEIGHT_IN_KG = 500

interface AssertValidWeightInput {
  weight: number | null | undefined
  unitSystem: UnitSystem
}

/** O peso, convertido para kg conforme o sistema de unidades, fica entre 20 e 500 kg. */
export const assertValidWeight = ({ weight, unitSystem }: AssertValidWeightInput): void => {
  if (weight === null || weight === undefined) return

  const weightInKg = toKilograms(weight, unitSystem)

  if (weightInKg < MIN_WEIGHT_IN_KG || weightInKg > MAX_WEIGHT_IN_KG) throw new InvalidWeightError()
}
