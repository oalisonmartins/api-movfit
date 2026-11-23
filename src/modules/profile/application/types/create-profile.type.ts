import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { BiologicalSex } from "../../../profile/domain/enums/biological-sex.enum"
import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { Goal } from "../../domain/enums/goal.enum"
import { SweatLevel } from "../../domain/enums/sweat-level.enum"
import { WeightChangePace } from "../../domain/enums/weight-change-pace.enum"
import { ProfileHttpOutput } from "../../http/presenters/profile.presenter"

export interface CreateProfileInput {
  biologicalSex: BiologicalSex
  unitSystem: UnitSystem
  birthDate: Date
  height: number
  currentWeight: number
  targetWeight?: number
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

export interface CreateProfileOutput {
  profile: ProfileHttpOutput
}
