import { CENTIMETERS_PER_INCH } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { roundToDecimals } from "./round-to-decimals.util"

/** Converte centímetros (unidade persistida) para o sistema do usuário, com até 2 casas decimais. */
export const fromCentimeters = (value: number, unitSystem: UnitSystem): number =>
  roundToDecimals({ value: unitSystem === "IMPERIAL" ? value / CENTIMETERS_PER_INCH : value, decimals: 2 })
