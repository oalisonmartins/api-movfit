import { WorkoutDayGetPayload as PrismaWorkoutDayGetPayload } from "generated/prisma/models"
import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import { WORKOUT_DAY_INCLUDE } from "./constants"

export type RawPrismaWorkoutDay = PrismaWorkoutDayGetPayload<{
  include: typeof WORKOUT_DAY_INCLUDE
}>

export class WorkoutDayMapper {
  static toDomain(rawWorkoutDay: RawPrismaWorkoutDay): WorkoutDay {
    return {
      id: rawWorkoutDay.id,
      name: rawWorkoutDay.name,
      coverImageUrl: rawWorkoutDay.coverImageUrl,
      estimatedDurationInSeconds: rawWorkoutDay.estimatedDurationInSeconds,
      isRest: rawWorkoutDay.isRest,
      weekDay: rawWorkoutDay.weekDay,
      createdAt: rawWorkoutDay.createdAt,
      updatedAt: rawWorkoutDay.updatedAt,
      exercises: rawWorkoutDay.exercises.map(exercise => ({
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
    }
  }
}
