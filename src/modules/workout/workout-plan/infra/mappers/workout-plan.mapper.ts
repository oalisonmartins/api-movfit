import { WorkoutPlanGetPayload as PrismaWorkoutPlanGetPayload } from "generated/prisma/models"
import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { WORKOUT_DAYS_INCLUDE } from "./constants"

export type RawPrismaWorkoutPlan = PrismaWorkoutPlanGetPayload<{
  include: typeof WORKOUT_DAYS_INCLUDE
}>

export class WorkoutPlanMapper {
  static toDomain(rawWorkoutPlan: RawPrismaWorkoutPlan): WorkoutPlan {
    return {
      id: rawWorkoutPlan.id,
      name: rawWorkoutPlan.name,
      isActive: rawWorkoutPlan.isActive,
      goal: rawWorkoutPlan.goal,
      userId: rawWorkoutPlan.userId,
      createdAt: rawWorkoutPlan.createdAt,
      updatedAt: rawWorkoutPlan.updatedAt,
      workoutDays: rawWorkoutPlan.workoutDays.map(workoutDay => ({
        id: workoutDay.id,
        name: workoutDay.name,
        coverImageUrl: workoutDay.coverImageUrl,
        estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
        isRest: workoutDay.isRest,
        weekDay: workoutDay.weekDay,
        createdAt: workoutDay.createdAt,
        updatedAt: workoutDay.updatedAt,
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
          createdAt: exercise.createdAt,
          updatedAt: exercise.updatedAt,
          plannedSets: exercise.plannedSets.map(plannedSet => ({
            id: plannedSet.id,
            order: plannedSet.order,
            typeId: plannedSet.typeId,
          })),
        })),
      })),
    }
  }
}
