import { RejectedExercise } from "../../domain/entities/rejected-exercise.entity"
import { RejectedExerciseHttpResponse, RejectedExercisePresenter } from "./rejected-exercise.presenter"

interface RejectedExercisesPresenterInput {
  rejectedExercises: RejectedExercise[]
}

interface RejectedExercisesHttpResponse {
  rejectedExercises: Array<RejectedExerciseHttpResponse["rejectedExercise"]>
}

export class RejectedExercisesPresenter {
  static toHttp({ rejectedExercises }: RejectedExercisesPresenterInput): RejectedExercisesHttpResponse {
    return {
      rejectedExercises: rejectedExercises.map(rejectedExercise => {
        return RejectedExercisePresenter.toHttp({ rejectedExercise }).rejectedExercise
      }),
    }
  }
}
