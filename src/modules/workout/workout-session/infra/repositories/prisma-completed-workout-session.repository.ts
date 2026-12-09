import { Injectable } from "@nestjs/common"
import { mapPrismaUniqueViolation } from "src/infra/database/map-prisma-unique-violation"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { CompletedWorkoutSession } from "../../domain/entities/completed-workout-session.entity"
import type { WorkoutSessionTarget } from "../../domain/entities/workout-session-target.entity"
import { CompletedWorkoutSessionRepository } from "../../domain/repositories/completed-workout-session.repository"
import type {
  CreateCompletedWorkoutSessionInput,
  FindCompletedWorkoutSessionByClientIdInput,
  FindCompletedWorkoutSessionByIdInput,
  FindCompletedWorkoutSessionsByPeriodInput,
  FindWorkoutSessionTargetInput,
  FindWorkoutSetTypeIdsInput,
  WorkoutSetTypeReference,
} from "../../domain/repositories/types/completed-workout-session-repository.type"
import {
  COMPLETED_WORKOUT_SESSION_INCLUDE,
  CompletedWorkoutSessionMapper,
} from "../mappers/completed-workout-session.mapper"

@Injectable()
export class PrismaCompletedWorkoutSessionRepository
  extends BaseRepository
  implements CompletedWorkoutSessionRepository
{
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOneByClientId({
    userId,
    clientId,
  }: FindCompletedWorkoutSessionByClientIdInput): Promise<CompletedWorkoutSession | null> {
    const rawWorkoutSession = await this.db.workoutSession.findUnique({
      where: { userId_clientId: { userId, clientId } },
      include: COMPLETED_WORKOUT_SESSION_INCLUDE,
    })

    if (!rawWorkoutSession || rawWorkoutSession.completedAt === null) return null

    return CompletedWorkoutSessionMapper.toDomain(rawWorkoutSession, rawWorkoutSession.completedAt)
  }

  async findOneById({
    userId,
    workoutSessionId,
  }: FindCompletedWorkoutSessionByIdInput): Promise<CompletedWorkoutSession | null> {
    const rawWorkoutSession = await this.db.workoutSession.findFirst({
      where: { id: workoutSessionId, userId, completedAt: { not: null } },
      include: COMPLETED_WORKOUT_SESSION_INCLUDE,
    })

    if (!rawWorkoutSession || rawWorkoutSession.completedAt === null) return null

    return CompletedWorkoutSessionMapper.toDomain(rawWorkoutSession, rawWorkoutSession.completedAt)
  }

  async findManyByPeriod({
    userId,
    from,
    to,
  }: FindCompletedWorkoutSessionsByPeriodInput): Promise<CompletedWorkoutSession[]> {
    const rawWorkoutSessions = await this.db.workoutSession.findMany({
      where: { userId, completedAt: { gte: from, lt: to } },
      include: COMPLETED_WORKOUT_SESSION_INCLUDE,
      orderBy: { completedAt: "desc" },
    })

    return rawWorkoutSessions.flatMap(rawWorkoutSession =>
      rawWorkoutSession.completedAt === null
        ? []
        : [CompletedWorkoutSessionMapper.toDomain(rawWorkoutSession, rawWorkoutSession.completedAt)],
    )
  }

  async findTarget({ userId, workoutDayId }: FindWorkoutSessionTargetInput): Promise<WorkoutSessionTarget | null> {
    const rawWorkoutDay = await this.db.workoutDay.findFirst({
      where: { id: workoutDayId, workoutPlan: { userId } },
      select: { id: true, workoutPlanId: true, exercises: { select: { id: true } } },
    })

    if (!rawWorkoutDay) return null

    return {
      workoutDayId: rawWorkoutDay.id,
      workoutPlanId: rawWorkoutDay.workoutPlanId,
      workoutExerciseIds: rawWorkoutDay.exercises.map(exercise => exercise.id),
    }
  }

  async findSetTypes({ userId, keys, customIds }: FindWorkoutSetTypeIdsInput): Promise<WorkoutSetTypeReference[]> {
    return this.db.workoutSetType.findMany({
      where: {
        OR: [
          { key: { in: keys }, userId: null },
          { id: { in: customIds }, userId },
        ],
      },
      select: { id: true, key: true },
    })
  }

  async create({ sets, ...input }: CreateCompletedWorkoutSessionInput): Promise<CompletedWorkoutSession> {
    try {
      return await this.createSession({ sets, ...input })
    } catch (error) {
      // Dois envios simultâneos do mesmo clientId: o perdedor devolve a sessão gravada pelo vencedor.
      if (input.clientId && mapPrismaUniqueViolation(error)) {
        const stored = await this.findOneByClientId({ userId: input.userId, clientId: input.clientId })

        if (stored) return stored
      }

      throw error
    }
  }

  private async createSession({
    sets,
    ...input
  }: CreateCompletedWorkoutSessionInput): Promise<CompletedWorkoutSession> {
    const rawWorkoutSession = await this.db.workoutSession.create({
      data: {
        userId: input.userId,
        clientId: input.clientId,
        workoutDayId: input.workoutDayId,
        startedAt: input.startedAt,
        completedAt: input.completedAt,
        totalRestedTimeInSeconds: input.totalRestedTimeInSeconds,
        sets: { create: sets },
      },
      include: COMPLETED_WORKOUT_SESSION_INCLUDE,
    })

    return CompletedWorkoutSessionMapper.toDomain(rawWorkoutSession, input.completedAt)
  }
}
