import type { WorkoutSetType } from "../entities/workout-set-type.entity"
import type { WorkoutSetTypeKey } from "../enums/workout-set-type-key.enum"
import type {
  CreateWorkoutSetTypeRepositoryInput,
  FindAvailableWorkoutSetTypesByIdsInput,
  FindCustomWorkoutSetTypeByIdInput,
  FindCustomWorkoutSetTypeByNameInput,
  ReplaceWorkoutSetTypeInPlannedSetsInput,
  RestoreWorkoutSetTypeRepositoryInput,
} from "./types/workout-set-type-repository.type"

export abstract class WorkoutSetTypeRepository {
  abstract findAvailable(userId: string): Promise<WorkoutSetType[]>
  abstract findAvailableByIds(input: FindAvailableWorkoutSetTypesByIdsInput): Promise<WorkoutSetType[]>
  abstract findSystemByKey(key: WorkoutSetTypeKey): Promise<WorkoutSetType | null>
  abstract findCustomById(input: FindCustomWorkoutSetTypeByIdInput): Promise<WorkoutSetType | null>
  abstract findCustomByName(input: FindCustomWorkoutSetTypeByNameInput): Promise<WorkoutSetType | null>
  abstract create(input: CreateWorkoutSetTypeRepositoryInput): Promise<WorkoutSetType>
  abstract restore(input: RestoreWorkoutSetTypeRepositoryInput): Promise<WorkoutSetType>
  abstract hasPerformedSets(workoutSetTypeId: string): Promise<boolean>
  abstract replaceInPlannedSets(input: ReplaceWorkoutSetTypeInPlannedSetsInput): Promise<void>
  abstract archive(workoutSetTypeId: string): Promise<void>
  abstract delete(workoutSetTypeId: string): Promise<void>
}
