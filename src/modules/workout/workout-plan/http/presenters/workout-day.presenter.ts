import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"

export type WorkoutDayHttpOutput = ReturnType<typeof WorkoutDayPresenter.toHttp>

export class WorkoutDayPresenter {
  static toHttp(workoutDay: WorkoutDay, unitSystem: UnitSystem) {
    return {
      id: workoutDay.id,
      name: workoutDay.name,
      isRest: workoutDay.isRest,
      estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
      coverImageUrl: workoutDay.coverImageUrl,
      weekDay: workoutDay.weekDay,
      exercises: workoutDay.exercises.map(exercise => ({
        id: exercise.id,
        name: exercise.name,
        order: exercise.order,
        primaryMuscle: exercise.primaryMuscle,
        isBodyweight: exercise.isBodyweight,
        targetSets: exercise.targetSets,
        minReps: exercise.minReps,
        maxReps: exercise.maxReps,
        targetRepsInReserve: exercise.targetRepsInReserve,
        restTimeInSeconds: exercise.restTimeInSeconds,
        weightIncrement: fromKilograms(exercise.weightIncrementInKg, unitSystem),
        sets: exercise.plannedSets.map(plannedSet => ({ order: plannedSet.order, typeId: plannedSet.typeId })),
      })),
    }
  }
}
