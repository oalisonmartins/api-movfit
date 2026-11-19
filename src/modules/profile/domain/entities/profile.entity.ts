import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { ActivityLevel } from "../enums/activity-level.enum"
import { BiologicalSex } from "../enums/biological-sex.enum"
import { Goal } from "../enums/goal.enum"

export class Profile {
  id: string
  userId: string
  birthDate: Date
  goal: Goal
  activityLevel: ActivityLevel
  unitSystem: UnitSystem
  currentWeightInKg: number
  targetWeightInKg: number | null
  heightInCm: number
  biologicalSex: BiologicalSex
  timezone: string
  locale: string
  language: string
  createdAt: Date
  updatedAt: Date
}
