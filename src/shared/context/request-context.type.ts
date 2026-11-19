import { ClsStore } from "nestjs-cls"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"

export interface RequestContextStorage extends ClsStore {
  userId: string
  timezone: string
  language: string
  locale: string
  unitSystem: UnitSystem
}
