import type { GetWorkoutPreferenceOutput } from "../../application/types/get-workout-preference.type"
import { WorkoutPreferenceDto } from "./workout-preference.dto"

export class GetWorkoutPreferenceResponseDto implements GetWorkoutPreferenceOutput {
  workoutPreference!: WorkoutPreferenceDto
}
