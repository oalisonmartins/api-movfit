import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { SetWorkoutPreferencesRequest } from "src/modules/onboarding/application/types/set-workout-preferences.type"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"

import { WorkoutPreference } from "../../domain/entities/workout-preference.entity"

@Injectable()
export class PrismaWorkoutPreferenceRepository extends BaseRepository implements WorkoutPreferenceRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<WorkoutPreference | null> {
    return this.db.workoutPreference.findFirst({
      where: { userId },
    })
  }

  async create(userId: string, data: SetWorkoutPreferencesRequest): Promise<WorkoutPreference> {
    return this.db.workoutPreference.create({
      data: {
        userId,
        goal: data.goal,
        experienceLevel: data.experienceLevel,
        sessionsDuration: data.sessionsDuration,
        availableDaysPerWeek: data.availableDaysPerWeek,
        availableTimePerDayInSeconds: data.availableTimePerDayInSeconds,
        emphasizedMuscles: data.emphasizedMuscles,
      },
    })
  }
}
