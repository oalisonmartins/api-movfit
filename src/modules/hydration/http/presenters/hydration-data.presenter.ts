import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"

interface ToHttpPresenterInput {
  profile: Profile
  workoutPreference: WorkoutPreference
}

export type HydrationDataHttpResponse = ReturnType<typeof HydrationDataPresenter.toHttp>

export class HydrationDataPresenter {
  static toHttp({ profile, workoutPreference }: ToHttpPresenterInput) {
    return {
      availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
      availableTimePerDayInSeconds: workoutPreference.availableTimePerDayInSeconds,
      currentWeightInKg: profile.currentWeightInKg,
      birthDate: profile.birthDate,
    }
  }
}
