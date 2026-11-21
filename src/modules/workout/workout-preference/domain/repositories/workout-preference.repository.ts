import { WorkoutPreference } from "../entities/workout-preference.entity"
import { CreateWorkoutPreferenceRepositoryInput } from "./types/create-workout-preference.type"
import { UpdateWorkoutPreferenceRepositoryInput } from "./types/update-workout-preference.type"

export abstract class WorkoutPreferenceRepository {
  abstract findOne(userId: string): Promise<WorkoutPreference | null>
  abstract create(userId: string, input: CreateWorkoutPreferenceRepositoryInput): Promise<WorkoutPreference>
  abstract update(input: UpdateWorkoutPreferenceRepositoryInput): Promise<WorkoutPreference>
}
