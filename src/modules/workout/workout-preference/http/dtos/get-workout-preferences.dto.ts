import type { GetWorkoutPreferencesOutput } from "../../application/types/get-workout-preferences.type";
import type { WorkoutPreference } from "../../domain/entities/workout-preference.entity";

export class GetWorkoutPreferencesResponseDto implements GetWorkoutPreferencesOutput {
  readonly workoutPreferences: WorkoutPreference;
}
