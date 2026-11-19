import { UnitSystem } from "src/shared/enums/unit-system.enum"
import { BiologicalSex } from "../../../profile/domain/enums/biological-sex.enum"
import { ActivityLevel } from "../../domain/enums/activity-level.enum"
import { Goal } from "../../domain/enums/goal.enum"
import { ProfileHttpOutput } from "../../http/presenters/profile.presenter"

/** Altura e pesos chegam no sistema de medidas informado em `unitSystem` (cm/kg ou in/lb). */
export interface CreateProfileInput {
  biologicalSex: BiologicalSex
  unitSystem: UnitSystem
  birthDate: Date
  height: number
  currentWeight: number
  targetWeight?: number
  goal: Goal
  activityLevel: ActivityLevel
  timezone: string
  language: string
  locale: string
}

export interface CreateProfileOutput {
  profile: ProfileHttpOutput
}
