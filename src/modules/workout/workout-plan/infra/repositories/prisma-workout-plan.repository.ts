import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import {
  CreateWorkoutExerciseInput,
  CreateWorkoutPlanRepositoryInput,
} from "../../domain/repositories/types/create-workout-plan.type"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"

const WORKOUT_DAYS_INCLUDE = {
  workoutDays: {
    include: {
      exercises: {
        where: { archivedAt: null },
        orderBy: { order: "asc" },
        include: {
          plannedSets: {
            orderBy: { order: "asc" },
            select: { id: true, order: true, typeId: true },
          },
        },
      },
    },
  },
} as const

const toExerciseData = (exercise: CreateWorkoutExerciseInput) => ({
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
})

@Injectable()
export class PrismaWorkoutPlanRepository extends BaseRepository implements WorkoutPlanRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create({ userId, name, goal, workoutDays }: CreateWorkoutPlanRepositoryInput): Promise<WorkoutPlan> {
    return this.db.workoutPlan.create({
      data: {
        userId,
        name,
        goal,
        isActive: true,
        workoutDays: {
          create: workoutDays.map(workoutDay => ({
            name: workoutDay.name,
            weekDay: workoutDay.weekDay,
            estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
            coverImageUrl: workoutDay.coverImageUrl,
            isRest: workoutDay.isRest,
            exercises: {
              create: workoutDay.exercises.map(exercise => ({
                ...toExerciseData(exercise),
                plannedSets: { create: exercise.plannedSets },
              })),
            },
          })),
        },
      },
      include: WORKOUT_DAYS_INCLUDE,
    })
  }

  async deactivateActive(userId: string): Promise<void> {
    await this.db.workoutPlan.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    })
  }

  async findActiveWithDays(userId: string): Promise<WorkoutPlan | null> {
    return this.db.workoutPlan.findFirst({
      where: { userId, isActive: true },
      include: WORKOUT_DAYS_INCLUDE,
    })
  }
}
