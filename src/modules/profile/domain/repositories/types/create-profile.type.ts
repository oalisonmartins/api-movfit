import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { ActivityLevel } from "../../enums/activity-level.enum"
import type { BiologicalSex } from "../../enums/biological-sex.enum"
import type { Goal } from "../../enums/goal.enum"

/** Dados persistidos do perfil, sempre no sistema métrico. */
export interface CreateProfileInput {
  biologicalSex: BiologicalSex
  unitSystem: UnitSystem
  birthDate: Date
  heightInCm: number
  currentWeightInKg: number
  targetWeightInKg?: number
  goal: Goal
  activityLevel: ActivityLevel
  timezone: string
  language: string
  locale: string
}
