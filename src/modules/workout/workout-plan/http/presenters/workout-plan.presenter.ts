import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"

type Input = {
  workoutPlan: WorkoutPlan
}

export type HttpOutput = ReturnType<typeof WorkoutPlanPresenter.toHttp>

export class WorkoutPlanPresenter {
  static toHttp({ workoutPlan }: Input) {
    return {
      id: workoutPlan.id,
      name: workoutPlan.name,
      goal: workoutPlan.goal,
      workoutDays: workoutPlan.workoutDays.map(workoutDay => ({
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
      })),
    }
  }
}
