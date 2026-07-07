import type { WorkoutPreference } from "../../domain/entities/workout-preference.entity";

export interface GetWorkoutPreferencesOutput {
  workoutPreferences: Omit<WorkoutPreference, "userId">;
}
