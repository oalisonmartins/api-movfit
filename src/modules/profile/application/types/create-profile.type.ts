import { BiologicalSex } from "../../../profile/domain/enums/biological-sex.enum"
import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { Goal } from "../../domain/enums/goal.enum"
import { UnitSystem } from "../../domain/enums/unit-system.enum"
import { ProfileHttpOutput } from "../../http/presenters/profile.presenter"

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

export interface CreateProfileOutput {
  profile: ProfileHttpOutput
}
