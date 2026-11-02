import type { WorkoutSetType } from "../../domain/entities/workout-set-type.entity"

export interface CreateWorkoutSetTypeInput {
  name: string
  isWorkingSet?: boolean
}

export interface CreateWorkoutSetTypeOutput {
  workoutSetType: WorkoutSetType
}
