import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"

export type WorkoutDayHttpOutput = ReturnType<typeof WorkoutDayPresenter.toHttp>

export class WorkoutDayPresenter {
  static toHttp(workoutDay: WorkoutDay) {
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
        weightIncrementInKg: exercise.weightIncrementInKg,
        sets: exercise.plannedSets.map(plannedSet => ({ order: plannedSet.order, typeId: plannedSet.typeId })),
      })),
    }
  }
}
