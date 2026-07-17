import { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"

export interface GetMeResponse {
  user: {
    id: string
    name: string
    email: string
    profile: Omit<Profile, "userId">
    workoutPreferences: Omit<WorkoutPreference, "userId">
    dietPreferences: Omit<DietPreference, "userId">
  }
}
