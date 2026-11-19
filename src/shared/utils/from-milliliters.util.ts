import { MILLILITERS_PER_US_FLUID_OUNCE } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { roundToDecimals } from "./round-to-decimals.util"

/** Converte mililitros (unidade persistida) para o sistema do usuário, com até 1 casa decimal. */
export const fromMilliliters = (value: number, unitSystem: UnitSystem): number =>
  roundToDecimals({ value: unitSystem === "IMPERIAL" ? value / MILLILITERS_PER_US_FLUID_OUNCE : value, decimals: 1 })
