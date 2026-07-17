import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"

import type { WorkoutPreference } from "../../../workout/workout-preference/domain/entities/workout-preference.entity"
import type { GetMeResponse } from "../../application/types/me.type"
import type { User } from "../../domain/entities/user.entity"

interface ToHttpPresenterData {
  user: User
  profile: Profile
  dietPreferences: DietPreference
  workoutPreferences: WorkoutPreference
}

export class GetMePresenter {
  static toHttp({ dietPreferences, profile, user, workoutPreferences }: ToHttpPresenterData): GetMeResponse {
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profile: {
          id: profile.id,
          activityLevel: profile.activityLevel,
          unitSystem: profile.unitSystem,
          timezone: profile.timezone,
          biologicalSex: profile.biologicalSex,
          birthDate: profile.birthDate,
          heightInCm: profile.heightInCm,
          targetWeightInKg: profile.targetWeightInKg,
          currentWeightInKg: profile.currentWeightInKg,
          createdAt: profile.createdAt,
          updatedAt: profile.updatedAt,
        },
        workoutPreferences: {
          id: workoutPreferences.id,
          experienceLevel: workoutPreferences.experienceLevel,
          sessionsDuration: workoutPreferences.sessionsDuration,
          emphasizedMuscles: workoutPreferences.emphasizedMuscles,
          availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
          availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
          goal: workoutPreferences.goal,
          createdAt: workoutPreferences.createdAt,
          updatedAt: workoutPreferences.updatedAt,
        },
        dietPreferences: {
          id: dietPreferences.id,
          goal: dietPreferences.goal,
          allergies: dietPreferences.allergies,
          dietType: dietPreferences.dietType,
          mealsPerDay: dietPreferences.mealsPerDay,
          restrictions: dietPreferences.restrictions,
          generationType: dietPreferences.generationType,
          createdAt: dietPreferences.createdAt,
          updatedAt: dietPreferences.updatedAt,
        },
      },
    }
  }
}
