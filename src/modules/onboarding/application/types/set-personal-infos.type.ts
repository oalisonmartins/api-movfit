import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ActivityLevel } from "src/modules/profile/domain/enums/activity-level.enum"
import { UnitSystem } from "src/modules/profile/domain/enums/unit-system.enum"
import { BiologicalSex } from "../../../profile/domain/enums/biological-sex.enum"

export interface SetPersonalInfosRequest {
  biologicalSex: BiologicalSex
  unitSystem: UnitSystem
  birthDate: Date
  heightInCm: number
  currentWeightInKg: number
  targetWeightInKg?: number
  activityLevel: ActivityLevel
  timezone: string
}

export interface SetPersonalInfosResponse {
  personalInfos: Profile
}
