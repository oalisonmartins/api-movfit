import { DietPreferenceDto } from "src/modules/diet/diet-preference/http/dtos/diet-preference.dto"
import { ProfileDto } from "src/modules/profile/http/dtos/profile.dto"
import { WorkoutPreferenceDto } from "src/modules/workout/workout-preference/http/dtos/workout-preference.dto"
import type { GetMeResponse } from "../../application/types/get-me.type"

export class GetMeResponseDto implements GetMeResponse {
  user: {
    id: string
    name: string
    email: string
    profile: ProfileDto
    workoutPreference: WorkoutPreferenceDto
    dietPreference: DietPreferenceDto
  }
}
