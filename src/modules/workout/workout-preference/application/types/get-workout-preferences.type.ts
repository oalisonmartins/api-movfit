import type { WorkoutPreference } from "../../domain/entities/workout-preference.entity"

export interface GetWorkoutPreferencesResponse {
  workoutPreferences: WorkoutPreference
}
