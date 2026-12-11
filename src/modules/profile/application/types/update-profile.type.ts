import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { Profile } from "../../domain/entities/profile.entity"
import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { BiologicalSex } from "../../domain/enums/biological-sex.enum"
import { Goal } from "../../domain/enums/goal.enum"
import { SweatLevel } from "../../domain/enums/sweat-level.enum"
import { WeightChangePace } from "../../domain/enums/weight-change-pace.enum"

export interface UpdateProfileInput {
  biologicalSex?: BiologicalSex
  unitSystem?: UnitSystem
  birthDate?: Date
  height?: number
  currentWeight?: number
  targetWeight?: number
  goal?: Goal
  activityLevel?: ActivityLevel
  bodyFatPercentage?: number | null
  sweatLevel?: SweatLevel | null
  weightChangePace?: WeightChangePace | null
  targetDate?: Date | null
  timezone?: string
  language?: string
  locale?: string
}

export interface UpdateProfileOutput {
  profile: Profile
}
