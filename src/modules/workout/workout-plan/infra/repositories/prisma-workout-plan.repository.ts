import { randomUUID } from "node:crypto"
import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { Pagination } from "src/shared/types/page.type"

import { WorkoutPlan } from "../../domain/entities/workout-plan.entity"
import {
  CreateWorkoutPlannedSetInput,
  CreateWorkoutPlanRepositoryInput,
} from "../../domain/repositories/types/create-workout-plan.type"
import {
  UpdateWorkoutDayRepositoryInput,
  UpdateWorkoutExerciseRepositoryInput,
  UpdateWorkoutPlanRepositoryInput,
} from "../../domain/repositories/types/update-workout-plan.type"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanMapper } from "../mappers/workout-plan.mapper"

const pickWorkoutDayFields = (workoutDay: UpdateWorkoutDayRepositoryInput) => ({
  name: workoutDay.name,
  isRest: workoutDay.isRest,
  estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
  coverImageUrl: workoutDay.coverImageUrl,
})

const pickWorkoutExerciseFields = (exercise: UpdateWorkoutExerciseRepositoryInput) => ({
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

const hasChangedFields = <Fields extends object>(current: Fields, next: Partial<Fields>) =>
  (Object.keys(next) as (keyof Fields)[]).some(key => next[key] !== undefined && next[key] !== current[key])

const havePlannedSetsChanged = (
  currentPlannedSets: Pick<CreateWorkoutPlannedSetInput, "order" | "typeId">[],
  nextPlannedSets: CreateWorkoutPlannedSetInput[],
) =>
  currentPlannedSets.length !== nextPlannedSets.length ||
  nextPlannedSets.some((plannedSet, position) => {
    const currentPlannedSet = currentPlannedSets[position]

    return currentPlannedSet?.order !== plannedSet.order || currentPlannedSet.typeId !== plannedSet.typeId
  })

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

      const currentWorkoutDays = await tx.workoutDay.findMany({
        where: {
          workoutPlanId: updatedWorkoutPlan.id,
          id: { in: input.workoutDays.map(workoutDay => workoutDay.id) },
        },
        include: {
          exercises: {
            include: { plannedSets: { orderBy: { order: "asc" } } },
          },
        },
      })
      const currentWorkoutDaysById = new Map(currentWorkoutDays.map(workoutDay => [workoutDay.id, workoutDay]))
      const changedWorkoutDays = input.workoutDays.filter(workoutDay => {
        const currentWorkoutDay = currentWorkoutDaysById.get(workoutDay.id)

        return !currentWorkoutDay || hasChangedFields(currentWorkoutDay, pickWorkoutDayFields(workoutDay))
      })
      const exercisesToSave = input.workoutDays.flatMap(workoutDay => {
        const currentExercisesById = new Map(
          (currentWorkoutDaysById.get(workoutDay.id)?.exercises ?? []).map(exercise => [exercise.id, exercise]),
        )

        return workoutDay.exercises.map(exercise => ({
          workoutDayId: workoutDay.id,
          exercise,
          currentExercise: exercise.id ? currentExercisesById.get(exercise.id) : undefined,
        }))
      })
      const createdExercises = exercisesToSave
        .filter(({ currentExercise }) => !currentExercise)
        .map(({ workoutDayId, exercise }) => ({ ...exercise, id: randomUUID(), workoutDayId }))
      const changedExercises = exercisesToSave.flatMap(({ exercise, currentExercise }) =>
        currentExercise && hasChangedFields(currentExercise, pickWorkoutExerciseFields(exercise))
          ? [{ ...exercise, id: currentExercise.id }]
          : [],
      )
      const exercisesWithChangedPlannedSets = exercisesToSave.flatMap(({ exercise, currentExercise }) =>
        currentExercise && havePlannedSetsChanged(currentExercise.plannedSets, exercise.plannedSets)
          ? [{ ...exercise, id: currentExercise.id }]
          : [],
      )

      for (const workoutDay of changedWorkoutDays) {
        await tx.workoutDay.update({
          where: {
            id: workoutDay.id,
            workoutPlanId: updatedWorkoutPlan.id,
          },
          data: pickWorkoutDayFields(workoutDay),
        })
      }

      for (const exercise of changedExercises) {
        await tx.workoutExercise.update({
          where: { id: exercise.id },
          data: pickWorkoutExerciseFields(exercise),
        })
      }

      if (createdExercises.length) {
        await tx.workoutExercise.createMany({
          data: createdExercises.map(exercise => ({
            id: exercise.id,
            workoutDayId: exercise.workoutDayId,
            ...pickWorkoutExerciseFields(exercise),
          })),
        })
      }

      if (exercisesWithChangedPlannedSets.length) {
        await tx.workoutPlannedSet.deleteMany({
          where: { workoutExerciseId: { in: exercisesWithChangedPlannedSets.map(exercise => exercise.id) } },
        })
      }

      const plannedSetsToCreate = [...createdExercises, ...exercisesWithChangedPlannedSets].flatMap(exercise =>
        exercise.plannedSets.map(plannedSet => ({ ...plannedSet, workoutExerciseId: exercise.id })),
      )

      if (plannedSetsToCreate.length) {
        await tx.workoutPlannedSet.createMany({ data: plannedSetsToCreate })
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

  async findMany(userId: string, isActive?: boolean, page?: Pagination): Promise<WorkoutPlan[]> {
    const workoutPlans = await this.db.workoutPlan.findMany({
      where: {
        userId,
        ...(isActive !== undefined && { isActive }),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...(page && { take: page.limit, skip: page.offset }),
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
