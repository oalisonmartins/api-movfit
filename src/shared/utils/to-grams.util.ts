import { GRAMS_PER_OUNCE } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"

export const toGrams = (value: number, unitSystem: UnitSystem): number =>
  unitSystem === "IMPERIAL" ? value * GRAMS_PER_OUNCE : value
