import { CENTIMETERS_PER_INCH } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { roundToDecimals } from "./round-to-decimals.util"

export const fromCentimeters = (value: number, unitSystem: UnitSystem): number =>
  roundToDecimals({ value: unitSystem === "IMPERIAL" ? value / CENTIMETERS_PER_INCH : value, decimals: 2 })
