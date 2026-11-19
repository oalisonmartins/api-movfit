import { KILOGRAMS_PER_POUND } from "src/shared/constants/unit-conversion.constants"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"

/** Converte um peso (lb ou kg) informado no sistema do usuário para quilogramas (unidade persistida). */
export const toKilograms = (value: number, unitSystem: UnitSystem): number =>
  unitSystem === "IMPERIAL" ? value * KILOGRAMS_PER_POUND : value
