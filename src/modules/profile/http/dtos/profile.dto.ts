import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { BiologicalSex } from "../../domain/enums/biological-sex.enum"
import { UnitSystem } from "../../domain/enums/unit-system.enum"
import { ProfileHttpOutput } from "../presenters/profile.presenter"

export class ProfileDto implements ProfileHttpOutput {
  id: string
  activityLevel: ActivityLevel
  biologicalSex: BiologicalSex
  birthDate: Date
  currentWeightInKg: number
  heightInCm: number
  targetWeightInKg: number | null
  timezone: string
  unitSystem: UnitSystem
  language: string
  locale: string
}
