import { CreateWorkoutPreferenceRequest } from "../../application/types/create-workout-preference.type"
import type { WorkoutPreference } from "../entities/workout-preference.entity"

export abstract class WorkoutPreferenceRepository {
  abstract findOne(userId: string): Promise<WorkoutPreference | null>
  abstract create(userId: string, data: CreateWorkoutPreferenceRequest): Promise<WorkoutPreference>
}
