import { RejectedExercise } from "../../domain/entities/rejected-exercise.entity"

export interface RejectExerciseInput {
  exerciseId: string
  name: string
}

export interface RejectExerciseOutput {
  rejectedExercise: RejectedExercise
}
