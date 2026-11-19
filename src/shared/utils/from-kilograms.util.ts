import { KILOGRAMS_PER_POUND } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { roundToDecimals } from "./round-to-decimals.util"

/** Converte quilogramas (unidade persistida) para o sistema do usuário, com até 2 casas decimais. */
export const fromKilograms = (value: number, unitSystem: UnitSystem): number =>
  roundToDecimals({ value: unitSystem === "IMPERIAL" ? value / KILOGRAMS_PER_POUND : value, decimals: 2 })
