import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"

export interface RecalculateDietPortionsInput {
  userId: string
  profile: Profile
  dietPreference: DietPreference
  workoutPreference: WorkoutPreference
}

export interface RecalculateDietInput extends RecalculateDietPortionsInput {
  dietId: string
}
