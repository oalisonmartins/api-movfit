import { randomUUID } from "node:crypto"

import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import { CreateWorkoutPlanRepositoryInput } from "../../domain/repositories/types/create-workout-plan.type"
import { UpdateWorkoutPlanRepositoryInput } from "../../domain/repositories/types/update-workout-plan.type"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanMapper } from "../mappers/workout-plan.mapper"

@Injectable()
export class PrismaWorkoutPlanRepository extends BaseRepository implements WorkoutPlanRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(input: CreateWorkoutPlanRepositoryInput): Promise<WorkoutPlan> {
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
          mode: input.mode,
          isActive: true,
        },
      })

      const workoutDays = input.workoutDays.map(workoutDay => ({
        ...workoutDay,
        id: randomUUID(),
        exercises: workoutDay.exercises.map(exercise => ({ ...exercise, id: randomUUID() })),
      }))
      const exercises = workoutDays.flatMap(workoutDay =>
        workoutDay.exercises.map(exercise => ({ ...exercise, workoutDayId: workoutDay.id })),
      )

      await tx.workoutDay.createMany({
        data: workoutDays.map(workoutDay => ({
          id: workoutDay.id,
          workoutPlanId: createdWorkoutPlan.id,
          name: workoutDay.name,
          weekDay: workoutDay.weekDay,
          estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
          coverImageUrl: workoutDay.coverImageUrl,
          isRest: workoutDay.isRest,
        })),
      })

      await tx.workoutExercise.createMany({
        data: exercises.map(exercise => ({
          id: exercise.id,
          workoutDayId: exercise.workoutDayId,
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
        })),
      })

      await tx.workoutPlannedSet.createMany({
        data: exercises.flatMap(exercise =>
          exercise.plannedSets.map(plannedSet => ({ ...plannedSet, workoutExerciseId: exercise.id })),
        ),
      })

      const workoutPlan = await tx.workoutPlan.findUniqueOrThrow({
        where: {
          id: createdWorkoutPlan.id,
          userId: input.userId,
        },
      })

      return WorkoutPlanMapper.toDomain(workoutPlan)
    })
  }

  async update(input: UpdateWorkoutPlanRepositoryInput): Promise<WorkoutPlan> {
    return this.db.$transaction(async tx => {
      const updatedWorkoutPlan = await tx.workoutPlan.update({
        where: {
          id: input.workoutPlanId,
          userId: input.userId,
        },
        data: {
          name: input.name,
          mode: input.mode,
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

      const workoutPlan = await tx.workoutPlan.findUniqueOrThrow({
        where: {
          id: updatedWorkoutPlan.id,
          userId: input.userId,
        },
      })

      return WorkoutPlanMapper.toDomain(workoutPlan)
    })
  }

  async activate(userId: string, workoutPlanId: string): Promise<void> {
    await this.db.$transaction(async tx => {
      await tx.workoutPlan.updateMany({
        where: {
          userId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      })

      await tx.workoutPlan.update({
        where: {
          userId,
          id: workoutPlanId,
        },
        data: {
          isActive: true,
        },
      })
    })
  }

  async findMany(userId: string, isActive?: boolean): Promise<WorkoutPlan[]> {
    const workoutPlans = await this.db.workoutPlan.findMany({
      where: {
        userId,
        ...(isActive !== undefined && { isActive }),
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return workoutPlans.map(WorkoutPlanMapper.toDomain)
  }

  async findOneById(userId: string, workoutPlanId: string): Promise<WorkoutPlan | null> {
    const workoutPlan = await this.db.workoutPlan.findUnique({
      where: {
        userId,
        id: workoutPlanId,
      },
    })

    return workoutPlan ? WorkoutPlanMapper.toDomain(workoutPlan) : null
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
