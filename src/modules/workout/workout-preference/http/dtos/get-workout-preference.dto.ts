import type { GetWorkoutPreferenceResponse } from "../../application/types/get-workout-preference.type"
import { WorkoutPreferenceDto } from "./workout-preference.dto"

export class GetWorkoutPreferenceResponseDto implements GetWorkoutPreferenceResponse {
  workoutPreference: WorkoutPreferenceDto
}
