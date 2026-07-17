import { CreateWorkoutPreferencesRequest } from "../../application/types/create-workout-preferences.type"
import type { WorkoutPreference } from "../entities/workout-preference.entity"

export abstract class WorkoutPreferenceRepository {
  abstract findOne(userId: string): Promise<WorkoutPreference | null>
  abstract create(userId: string, input: CreateWorkoutPreferencesRequest): Promise<WorkoutPreference>
}
