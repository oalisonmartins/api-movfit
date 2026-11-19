import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { BiologicalSex } from "../../domain/enums/biological-sex.enum"
import { Goal } from "../../domain/enums/goal.enum"

export class ProfileDto {
  id: string
  goal: Goal
  activityLevel: ActivityLevel
  biologicalSex: BiologicalSex
  birthDate: Date
  /** Peso atual em kg (METRIC) ou lb (IMPERIAL). */
  currentWeight: number
  /** Altura em cm (METRIC) ou in (IMPERIAL). */
  height: number
  /** Peso alvo em kg (METRIC) ou lb (IMPERIAL). */
  targetWeight: number | null
  unitSystem: UnitSystem
  timezone: string
  language: string
  locale: string
}
