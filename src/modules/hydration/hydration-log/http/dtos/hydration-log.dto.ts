import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HydrationLogHttpOutput } from "../presenters/hydration-log.presenter"

export class HydrationLogDto implements HydrationLogHttpOutput {
  id: string
  userId: string
  date: Date
  unitSystem: UnitSystem
  targetConsumption: number
  totalConsumed: number
}
