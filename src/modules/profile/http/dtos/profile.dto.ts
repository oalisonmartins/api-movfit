import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { BiologicalSex } from "../../domain/enums/biological-sex.enum"
import { Goal } from "../../domain/enums/goal.enum"
import { UnitSystem } from "../../domain/enums/unit-system.enum"

export class ProfileDto {
  id: string
  goal: Goal
  activityLevel: ActivityLevel
  biologicalSex: BiologicalSex
  birthDate: Date
  currentWeightInKg: number
  heightInCm: number
  targetWeightInKg: number | null
  unitSystem: UnitSystem
  timezone: string
  language: string
  locale: string
}
