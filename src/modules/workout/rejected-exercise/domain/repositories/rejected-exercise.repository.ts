import type { RejectedExercise } from "../entities/rejected-exercise.entity"
import type {
  DeleteRejectedExerciseRepositoryInput,
  UpsertRejectedExerciseRepositoryInput,
} from "./types/rejected-exercise-repository.type"

export abstract class RejectedExerciseRepository {
  abstract findAll(userId: string): Promise<RejectedExercise[]>
  abstract upsert(input: UpsertRejectedExerciseRepositoryInput): Promise<RejectedExercise>
  abstract delete(input: DeleteRejectedExerciseRepositoryInput): Promise<void>
}
