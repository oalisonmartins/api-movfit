import { Injectable } from "@nestjs/common";
import { WorkoutPreference } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma.service";
import { TransactionContextService } from "src/infra/database/providers/transaction-context.service";
import { BaseRepository } from "src/infra/prisma/repositories/base.repository";
import { SetWorkoutPreferencesInput } from "src/modules/onboarding/application/types/set-workout-preferences.type";
import { WorkoutPreferenceRepository } from "src/modules/workout/preference/repositories/workout-preference.repository";

@Injectable()
export class PrismaWorkoutPreferenceRepository extends BaseRepository implements WorkoutPreferenceRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async findOne(userId: string): Promise<WorkoutPreference | null> {
    return await this.db.workoutPreference.findFirst({
      where: { userId },
    });
  }

  async create(userId: string, input: SetWorkoutPreferencesInput): Promise<WorkoutPreference> {
    return await this.db.workoutPreference.create({
      data: {
        userId,
        goal: input.goal,
        availableDaysPerWeek: input.availableDaysPerWeek,
        availableTimePerDayInSeconds: input.availableTimePerDayInSeconds,
        emphasizedMuscles: input.emphasizedMuscles,
      },
    });
  }
}
