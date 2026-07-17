import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"

import type { WorkoutPreference } from "../../../workout/workout-preference/domain/entities/workout-preference.entity"
import type { GetMeResponse } from "../../application/types/me.type"

export class GetMeResponseDto implements GetMeResponse {
  user: {
    id: string
    name: string
    email: string
    profile: Omit<Profile, "userId">
    workoutPreferences: Omit<WorkoutPreference, "userId">
    dietPreferences: Omit<DietPreference, "userId">
  }
}
