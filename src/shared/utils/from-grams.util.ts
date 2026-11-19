import { GRAMS_PER_OUNCE } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { roundToDecimals } from "./round-to-decimals.util"

/** Converte gramas (unidade persistida) para o sistema do usuário, com até 2 casas decimais. */
export const fromGrams = (value: number, unitSystem: UnitSystem): number =>
  roundToDecimals({ value: unitSystem === "IMPERIAL" ? value / GRAMS_PER_OUNCE : value, decimals: 2 })
