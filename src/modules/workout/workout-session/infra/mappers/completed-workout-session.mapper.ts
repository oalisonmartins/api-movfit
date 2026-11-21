import type { Prisma } from "generated/prisma/client"
import type {
  CompletedWorkoutSession,
  CompletedWorkoutSessionExercise,
} from "../../domain/entities/completed-workout-session.entity"

export const COMPLETED_WORKOUT_SESSION_INCLUDE = {
  workoutDay: { select: { name: true, workoutPlanId: true } },
  sets: {
    include: {
      type: { select: { key: true } },
      workoutExercise: { select: { id: true, name: true, order: true, isBodyweight: true, restTimeInSeconds: true } },
    },
    orderBy: [{ workoutExercise: { order: "asc" } }, { order: "asc" }],
  },
} satisfies Prisma.WorkoutSessionInclude

type RawCompletedWorkoutSession = Prisma.WorkoutSessionGetPayload<{ include: typeof COMPLETED_WORKOUT_SESSION_INCLUDE }>

export class CompletedWorkoutSessionMapper {
  static toDomain(rawWorkoutSession: RawCompletedWorkoutSession, completedAt: Date): CompletedWorkoutSession {
    const exercisesById = new Map<string, CompletedWorkoutSessionExercise>()

    for (const rawSet of rawWorkoutSession.sets) {
      const exercise = exercisesById.get(rawSet.workoutExerciseId) ?? {
        workoutExerciseId: rawSet.workoutExercise.id,
        name: rawSet.workoutExercise.name,
        isBodyweight: rawSet.workoutExercise.isBodyweight,
        restTimeInSeconds: rawSet.workoutExercise.restTimeInSeconds,
        sets: [],
      }

      exercise.sets.push({
        id: rawSet.id,
        order: rawSet.order,
        typeId: rawSet.typeId,
        typeKey: rawSet.type.key,
        isPlanned: rawSet.isPlanned,
        reps: rawSet.reps,
        weightInKg: rawSet.weightInKg,
        repsInReserve: rawSet.repsInReserve,
        notes: rawSet.notes,
        completedAt: rawSet.completedAt,
      })

      exercisesById.set(rawSet.workoutExerciseId, exercise)
    }

    return {
      id: rawWorkoutSession.id,
      clientId: rawWorkoutSession.clientId,
      userId: rawWorkoutSession.userId,
      workoutPlanId: rawWorkoutSession.workoutDay.workoutPlanId,
      workoutDayId: rawWorkoutSession.workoutDayId,
      name: rawWorkoutSession.workoutDay.name,
      startedAt: rawWorkoutSession.startedAt,
      completedAt,
      totalRestedTimeInSeconds: rawWorkoutSession.totalRestedTimeInSeconds,
      exercises: [...exercisesById.values()],
      createdAt: rawWorkoutSession.createdAt,
    }
  }
}
