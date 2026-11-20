import type { UnitSystem } from "src/shared/enums/unit-system.enum"

export const DEFAULT_WEIGHT_INCREMENT_BY_UNIT_SYSTEM: Record<UnitSystem, number> = {
  METRIC: 2.5,
  IMPERIAL: 5,
}
