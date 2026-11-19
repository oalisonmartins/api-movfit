import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HydrationLogHttpOutput } from "../presenters/hydration-log.presenter"

export class HydrationLogDto implements HydrationLogHttpOutput {
  id: string
  userId: string
  date: Date
  unitSystem: UnitSystem
  /** Meta diária em ml (METRIC) ou fl oz (IMPERIAL). */
  targetConsumption: number
  /** Total consumido em ml (METRIC) ou fl oz (IMPERIAL). */
  totalConsumed: number
}
