import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"
import type { CompletedWorkoutSession } from "../../domain/entities/completed-workout-session.entity"

export type CompletedWorkoutSessionHttpOutput = ReturnType<typeof CompletedWorkoutSessionPresenter.toHttp>

export class CompletedWorkoutSessionPresenter {
  static toHttp(workoutSession: CompletedWorkoutSession, unitSystem: UnitSystem) {
    return {
      id: workoutSession.id,
      clientId: workoutSession.clientId,
      workoutPlanId: workoutSession.workoutPlanId,
      workoutDayId: workoutSession.workoutDayId,
      name: workoutSession.name,
      startedAt: workoutSession.startedAt,
      completedAt: workoutSession.completedAt,
      totalRestedTimeInSeconds: workoutSession.totalRestedTimeInSeconds,
      exercises: workoutSession.exercises.map(exercise => ({
        workoutExerciseId: exercise.workoutExerciseId,
        name: exercise.name,
        isBodyweight: exercise.isBodyweight,
        restTimeInSeconds: exercise.restTimeInSeconds,
        sets: exercise.sets.map(workoutSet => ({
          id: workoutSet.id,
          typeId: workoutSet.typeKey ?? workoutSet.typeId,
          isPlanned: workoutSet.isPlanned,
          reps: workoutSet.reps,
          weight: workoutSet.weightInKg === null ? null : fromKilograms(workoutSet.weightInKg, unitSystem),
          repsInReserve: workoutSet.repsInReserve,
          notes: workoutSet.notes,
          completedAt: workoutSet.completedAt,
        })),
      })),
    }
  }
}
