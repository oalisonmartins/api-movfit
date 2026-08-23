import { CreateWorkoutPreferenceInput } from "../../application/types/create-workout-preference.type"
import { WorkoutPreference } from "../entities/workout-preference.entity"

export abstract class WorkoutPreferenceRepository {
  abstract findOne(userId: string): Promise<WorkoutPreference | null>
  abstract create(userId: string, input: CreateWorkoutPreferenceInput): Promise<WorkoutPreference>
}
