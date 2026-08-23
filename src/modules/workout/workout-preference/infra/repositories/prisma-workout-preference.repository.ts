import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { CreateWorkoutPreferenceInput } from "../../application/types/create-workout-preference.type"
import { WorkoutPreference } from "../../domain/entities/workout-preference.entity"
import { WorkoutPreferenceMapper } from "../mappers/workout-preference.mapper"

@Injectable()
export class PrismaWorkoutPreferenceRepository extends BaseRepository implements WorkoutPreferenceRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<WorkoutPreference | null> {
    const raw = await this.db.workoutPreference.findFirst({
      where: { userId },
    })

    if (!raw) return null

    return WorkoutPreferenceMapper.toDomain(raw)
  }

  async create(userId: string, input: CreateWorkoutPreferenceInput): Promise<WorkoutPreference> {
    const raw = await this.db.workoutPreference.create({
      data: {
        userId,
        goal: input.goal,
        experienceLevel: input.experienceLevel,
        sessionsDuration: input.sessionsDuration,
        availableDaysPerWeek: input.availableDaysPerWeek,
        availableTimePerDayInSeconds: input.availableTimePerDayInSeconds,
        emphasizedMuscles: input.emphasizedMuscles,
      },
    })

    return WorkoutPreferenceMapper.toDomain(raw)
  }
}
