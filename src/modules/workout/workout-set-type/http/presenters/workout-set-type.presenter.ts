import type { WorkoutSetType } from "../../domain/entities/workout-set-type.entity"

interface Input {
  workoutSetType: WorkoutSetType
}

export type WorkoutSetTypeHttpOutput = ReturnType<typeof WorkoutSetTypePresenter.toHttp>

export class WorkoutSetTypePresenter {
  static toHttp({ workoutSetType }: Input) {
    return {
      id: workoutSetType.id,
      key: workoutSetType.key,
      name: workoutSetType.name,
      isWorkingSet: workoutSetType.isWorkingSet,
      isCustom: workoutSetType.userId !== null,
    }
  }
}
