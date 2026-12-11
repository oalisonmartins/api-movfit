import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromCentimeters } from "src/shared/utils/from-centimeters.util"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"
import type { Profile } from "../../domain/entities/profile.entity"
import type { ActivityLevel } from "../../domain/enums/activity-level.enum"
import type { BiologicalSex } from "../../domain/enums/biological-sex.enum"
import type { Goal } from "../../domain/enums/goal.enum"
import type { SweatLevel } from "../../domain/enums/sweat-level.enum"
import type { WeightChangePace } from "../../domain/enums/weight-change-pace.enum"

export interface ProfileHttpResponse {
  profile: {
    id: string
    goal: Goal
    activityLevel: ActivityLevel
    unitSystem: UnitSystem
    biologicalSex: BiologicalSex
    birthDate: Date
    height: number
    targetWeight: number | null
    currentWeight: number
    timezone: string
    language: string
    locale: string
    bodyFatPercentage: number | null
    sweatLevel: SweatLevel | null
    weightChangePace: WeightChangePace | null
    targetDate: Date | null
    locationUpdatedAt: Date | null
  }
}

export class ProfilePresenter {
  static toHttp(profile: Profile): ProfileHttpResponse {
    const { unitSystem } = profile

    return {
      profile: {
        unitSystem,
        id: profile.id,
        goal: profile.goal,
        activityLevel: profile.activityLevel,
        biologicalSex: profile.biologicalSex,
        birthDate: profile.birthDate,
        height: Math.round(fromCentimeters(profile.heightInCm, unitSystem)),
        targetWeight: profile.targetWeightInKg === null ? null : fromKilograms(profile.targetWeightInKg, unitSystem),
        currentWeight: fromKilograms(profile.currentWeightInKg, unitSystem),
        timezone: profile.timezone,
        language: profile.language,
        locale: profile.locale,
        bodyFatPercentage: profile.bodyFatPercentage,
        sweatLevel: profile.sweatLevel,
        weightChangePace: profile.weightChangePace,
        targetDate: profile.targetDate,
        locationUpdatedAt: profile.locationUpdatedAt,
      },
    }
  }
}
