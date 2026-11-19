import { MILLILITERS_PER_US_FLUID_OUNCE } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"

/** Converte um volume (fl oz ou ml) informado no sistema do usuário para mililitros (unidade persistida). */
export const toMilliliters = (value: number, unitSystem: UnitSystem): number =>
  unitSystem === "IMPERIAL" ? value * MILLILITERS_PER_US_FLUID_OUNCE : value
