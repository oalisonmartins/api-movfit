import { DietPreferenceHttpResponse } from "src/modules/diet/diet-preference/http/presenters/diet-preference.presenter"
import { ProfileHttpResponse } from "src/modules/profile/http/presenters/profile.presenter"
import { WorkoutPreferenceHttpResponse } from "src/modules/workout/workout-preference/http/presenters/workout-preference.presenter"
import type { GetMeResponse } from "../../application/types/get-me.type"

export class GetMeResponseDto implements GetMeResponse {
  user: {
    id: string
    name: string
    email: string
    profile: ProfileHttpResponse
    workoutPreference: WorkoutPreferenceHttpResponse
    dietPreference: DietPreferenceHttpResponse
  }
}
