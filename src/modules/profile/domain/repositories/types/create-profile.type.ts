import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { ActivityLevel } from "../../enums/activity-level.enum"
import type { BiologicalSex } from "../../enums/biological-sex.enum"
import type { Goal } from "../../enums/goal.enum"
import type { SweatLevel } from "../../enums/sweat-level.enum"
import type { WeightChangePace } from "../../enums/weight-change-pace.enum"

export interface CreateProfileInput {
  biologicalSex: BiologicalSex
  unitSystem: UnitSystem
  birthDate: Date
  heightInCm: number
  currentWeightInKg: number
  targetWeightInKg?: number
  goal: Goal
  activityLevel: ActivityLevel
  bodyFatPercentage?: number | null
  sweatLevel?: SweatLevel | null
  weightChangePace?: WeightChangePace | null
  targetDate?: Date | null
  timezone: string
  language: string
  locale: string
}
