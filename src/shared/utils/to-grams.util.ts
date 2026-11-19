import { GRAMS_PER_OUNCE } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"

/** Converte uma quantidade de alimento (oz ou g) informada no sistema do usuário para gramas (unidade persistida). */
export const toGrams = (value: number, unitSystem: UnitSystem): number =>
  unitSystem === "IMPERIAL" ? value * GRAMS_PER_OUNCE : value
