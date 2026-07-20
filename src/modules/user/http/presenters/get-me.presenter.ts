import { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import { DietPreferencePresenter } from "src/modules/diet/diet-preference/http/presenters/diet-preference.presenter"
import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ProfilePresenter } from "src/modules/profile/http/presenters/profile.presenter"
import type { GetMeResponse } from "src/modules/user/application/types/get-me.type"
import { User } from "src/modules/user/domain/entities/user.entity"
import { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { WorkoutPreferencePresenter } from "src/modules/workout/workout-preference/http/presenters/workout-preference.presenter"

interface ToHttpPresenterInput {
  user: User
  profile: Profile
  dietPreference: DietPreference
  workoutPreference: WorkoutPreference
}

export class GetMePresenter {
  static toHttp({ user, profile, dietPreference, workoutPreference }: ToHttpPresenterInput): GetMeResponse {
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profile: ProfilePresenter.toHttp(profile),
        workoutPreference: WorkoutPreferencePresenter.toHttp(workoutPreference),
        dietPreference: DietPreferencePresenter.toHttp(dietPreference),
      },
    }
  }
}
