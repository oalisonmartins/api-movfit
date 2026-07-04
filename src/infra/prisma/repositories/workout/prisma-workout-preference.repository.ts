import { Injectable } from '@nestjs/common'
import { WorkoutPreference } from 'generated/prisma/client'
import { PrismaService } from 'src/infra/database/prisma.service'
import { TransactionContextService } from 'src/infra/database/providers/transaction-context.service'
import { BaseRepository } from 'src/infra/prisma/repositories/base.repository'
import { SetWorkoutPreferenceInput } from 'src/modules/onboarding/types/set-workout-preference.types'
import { WorkoutPreferencesRepository } from 'src/modules/workout/preference/repositories/workout-preference.repository'

@Injectable()
export class PrismaWorkoutPreferenceRepository
  extends BaseRepository
  implements WorkoutPreferencesRepository
{
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<WorkoutPreference | null> {
    return await this.db.workoutPreference.findFirst({
      where: { userId },
    })
  }

  async create(userId: string, input: SetWorkoutPreferenceInput): Promise<WorkoutPreference> {
    return await this.db.workoutPreference.create({
      data: {
        userId,
        goal: input.goal,
        availableDaysPerWeek: input.availableDaysPerWeek,
        availableTimePerDayInSeconds: input.availableTimePerDayInSeconds,
        emphasizedMuscles: input.emphasizedMuscles,
      },
    })
  }
}
