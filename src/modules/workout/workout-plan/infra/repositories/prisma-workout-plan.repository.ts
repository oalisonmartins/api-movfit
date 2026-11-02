import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { CreateWorkoutPlanRepositoryInput } from "../../domain/repositories/types/create-workout-plan.type"
import { UpdateWorkoutPlanRepositoryInput } from "../../domain/repositories/types/update-workout-plan.type"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WORKOUT_DAYS_INCLUDE } from "../mappers/constants"
import { WorkoutPlanMapper } from "../mappers/workout-plan.mapper"

@Injectable()
export class PrismaWorkoutPlanRepository extends BaseRepository implements WorkoutPlanRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(input: CreateWorkoutPlanRepositoryInput): Promise<WorkoutPlan | null> {
    return this.db.$transaction(async tx => {
      await tx.workoutPlan.updateMany({
        where: {
          userId: input.userId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      })

      const createdWorkoutPlan = await tx.workoutPlan.create({
        data: {
          userId: input.userId,
          name: input.name,
          goal: input.goal,
          isActive: true,
        },
      })

      for (const workoutDay of input.workoutDays) {
        const createdWorkoutDay = await tx.workoutDay.create({
          data: {
            workoutPlanId: createdWorkoutPlan.id,
            name: workoutDay.name,
            weekDay: workoutDay.weekDay,
            estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
            coverImageUrl: workoutDay.coverImageUrl,
            isRest: workoutDay.isRest,
          },
        })

        for (const exercise of workoutDay.exercises) {
          await tx.workoutExercise.create({
            data: {
              workoutDayId: createdWorkoutDay.id,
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
              plannedSets: {
                create: exercise.plannedSets,
              },
            },
          })
        }
      }

      const workoutPlan = await tx.workoutPlan.findUnique({
        where: {
          id: createdWorkoutPlan.id,
          userId: input.userId,
        },
        include: WORKOUT_DAYS_INCLUDE,
      })

      return workoutPlan ? WorkoutPlanMapper.toDomain(workoutPlan) : null
    })
  }

  async update(input: UpdateWorkoutPlanRepositoryInput): Promise<WorkoutPlan | null> {
    return this.db.$transaction(async tx => {
      const updatedWorkoutPlan = await tx.workoutPlan.update({
        where: {
          id: input.workoutPlanId,
          userId: input.userId,
        },
        data: {
          name: input.name,
        },
      })

      for (const workoutDay of input.workoutDays) {
        await tx.workoutDay.update({
          where: {
            id: workoutDay.id,
            workoutPlanId: updatedWorkoutPlan.id,
          },
          data: {
            name: workoutDay.name,
            isRest: workoutDay.isRest,
            estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
            coverImageUrl: workoutDay.coverImageUrl,
          },
        })

        for (const exercise of workoutDay.exercises) {
          await tx.workoutExercise.upsert({
            where: {
              id: exercise.id,
              workoutDayId: workoutDay.id,
            },
            create: {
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
              workoutDayId: workoutDay.id,
              plannedSets: {
                create: exercise.plannedSets,
              },
            },
            update: {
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
              plannedSets: {
                deleteMany: {},
                create: exercise.plannedSets,
              },
            },
          })
        }
      }

      if (input.archivedExerciseIds.length) {
        await tx.workoutExercise.updateMany({
          where: {
            id: { in: input.archivedExerciseIds },
          },
          data: {
            archivedAt: new Date(),
          },
        })
      }

      if (input.deletedExerciseIds.length) {
        await tx.workoutExercise.deleteMany({
          where: { id: { in: input.deletedExerciseIds } },
        })
      }

      const workoutPlan = await tx.workoutPlan.findUnique({
        where: {
          id: updatedWorkoutPlan.id,
          userId: input.userId,
        },
        include: WORKOUT_DAYS_INCLUDE,
      })

      return workoutPlan ? WorkoutPlanMapper.toDomain(workoutPlan) : null
    })
  }

  async findActiveWithDays(userId: string): Promise<WorkoutPlan | null> {
    const activeWorkoutPlan = await this.db.workoutPlan.findFirst({
      where: {
        userId,
        isActive: true,
      },
      include: WORKOUT_DAYS_INCLUDE,
    })

    return activeWorkoutPlan ? WorkoutPlanMapper.toDomain(activeWorkoutPlan) : null
  }

  async findOneById(workoutPlanId: string, userId: string): Promise<WorkoutPlan | null> {
    return this.db.workoutPlan.findFirst({
      where: { id: workoutPlanId, userId },
      include: WORKOUT_DAYS_INCLUDE,
    })
  }

  async findExerciseIdsWithPerformedSets(workoutExerciseIds: string[]): Promise<string[]> {
    if (!workoutExerciseIds.length) return []

    const performedSets = await this.db.workoutSet.findMany({
      where: { workoutExerciseId: { in: workoutExerciseIds } },
      distinct: ["workoutExerciseId"],
      select: { workoutExerciseId: true },
    })

    return performedSets.map(performedSet => performedSet.workoutExerciseId)
  }
}
