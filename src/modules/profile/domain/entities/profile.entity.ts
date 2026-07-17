import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { ActivityLevel } from "../enums/activity-level.enum"
import { UnitSystem } from "../enums/unit-system.enum"

export class Profile {
  id: string
  userId: string
  activityLevel: ActivityLevel
  unitSystem: UnitSystem
  currentWeightInKg: number
  targetWeightInKg: number | null
  heightInCm: number
  biologicalSex: BiologicalSex
  timezone: string
  birthDate: Date
  createdAt: Date
  updatedAt: Date
}
