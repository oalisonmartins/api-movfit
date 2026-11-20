import { MILLILITERS_PER_US_FLUID_OUNCE } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { roundToDecimals } from "./round-to-decimals.util"

export const fromMilliliters = (value: number, unitSystem: UnitSystem): number =>
  roundToDecimals({ value: unitSystem === "IMPERIAL" ? value / MILLILITERS_PER_US_FLUID_OUNCE : value, decimals: 1 })
