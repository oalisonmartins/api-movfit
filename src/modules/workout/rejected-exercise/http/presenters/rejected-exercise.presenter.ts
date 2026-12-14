import type { RejectedExercise } from "../../domain/entities/rejected-exercise.entity"

interface RejectedExercisePresenterInput {
  rejectedExercise: RejectedExercise
}

export interface RejectedExerciseHttpResponse {
  rejectedExercise: {
    id: string
    exerciseId: string
    name: string
    createdAt: Date
  }
}

export class RejectedExercisePresenter {
  static toHttp({ rejectedExercise }: RejectedExercisePresenterInput): RejectedExerciseHttpResponse {
    return {
      rejectedExercise: {
        id: rejectedExercise.id,
        exerciseId: rejectedExercise.exerciseId,
        name: rejectedExercise.name,
        createdAt: rejectedExercise.createdAt,
      },
    }
  }
}
