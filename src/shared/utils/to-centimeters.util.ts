import { CENTIMETERS_PER_INCH } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"

/** Converte um comprimento (in ou cm) informado no sistema do usuário para centímetros (unidade persistida). */
export const toCentimeters = (value: number, unitSystem: UnitSystem): number =>
  unitSystem === "IMPERIAL" ? value * CENTIMETERS_PER_INCH : value
