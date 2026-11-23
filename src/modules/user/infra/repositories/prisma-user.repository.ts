import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { WeightLogMapper } from "src/modules/weight-log/infra/mappers/weight-log.mapper"
import { CreateUserInput } from "../../application/types/create-user.type"
import { User } from "../../domain/entities/user.entity"
import type { CompleteOnboardingInput } from "../../domain/repositories/types/complete-onboarding-input.type"
import type { UserDataExport } from "../../domain/repositories/types/user-data-export.type"
import type { UserWithLastWeightLog } from "../../domain/repositories/types/user-with-last-weight-log.type"
import { UserMapper } from "../mappers/user.mapper"
import { USER_DATA_EXPORT_INCLUDE, UserDataExportMapper } from "../mappers/user-data-export.mapper"

@Injectable()
export class PrismaUserRepository extends BaseRepository implements UserRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(input: CreateUserInput): Promise<User> {
    const rawUser = await this.db.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: input.password,
      },
    })

    return UserMapper.toDomain(rawUser)
  }

  async findOneById(userId: string): Promise<User | null> {
    const rawUser = await this.db.user.findUnique({
      where: { id: userId },
    })

    return rawUser ? UserMapper.toDomain(rawUser) : null
  }

  async findOneByEmail(email: string): Promise<User | null> {
    const rawUser = await this.db.user.findUnique({
      where: { email },
    })

    return rawUser ? UserMapper.toDomain(rawUser) : null
  }

  /**
   * Persiste todas as etapas do onboarding atomicamente. Entidades que o usuário já criou pelos
   * endpoints individuais são preservadas (upsert com `update: {}`).
   */
  async completeOnboarding({
    userId,
    date,
    profile,
    dietPreference,
    workoutPreference,
    measurements,
  }: CompleteOnboardingInput): Promise<void> {
    await this.db.$transaction(async tx => {
      const { currentWeightInKg } = await tx.profile.upsert({
        where: { userId },
        create: { userId, ...profile },
        update: {},
      })

      await tx.dietPreference.upsert({
        where: { userId },
        create: { userId, ...dietPreference },
        update: {},
      })

      await tx.workoutPreference.upsert({
        where: { userId },
        create: {
          userId,
          experienceLevel: workoutPreference.experienceLevel,
          sessionsDuration: workoutPreference.sessionsDuration,
          availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
          availableWeekDays: workoutPreference.availableWeekDays,
          availableTimePerDayInSeconds: workoutPreference.availableTimePerDayInSeconds,
          emphasizedMuscles: workoutPreference.emphasizedMuscles,
          trainingStyle: workoutPreference.trainingStyle,
          weeklyCardioMinutes: workoutPreference.weeklyCardioMinutes,
        },
        update: {},
      })

      const bodyMeasurementLog = await tx.bodyMeasurementLog.upsert({
        where: { userId_date: { userId, date } },
        create: { userId, date },
        update: {},
      })

      if (measurements.length > 0) {
        await tx.bodyMeasurementEntry.createMany({
          data: measurements.map(({ site, valueInCm }) => ({
            userId,
            bodyMeasurementLogId: bodyMeasurementLog.id,
            site,
            valueInCm,
          })),
          skipDuplicates: true,
        })
      }

      // O WeightLog é a fonte da verdade do peso: só cria o primeiro registro, espelhando o profile.
      const existingWeightLog = await tx.weightLog.findFirst({
        where: { userId },
        select: { id: true },
      })

      if (existingWeightLog === null) {
        await tx.weightLog.create({
          data: { userId, date, weightInKg: currentWeightInKg },
        })
      }

      await tx.user.update({
        where: { id: userId },
        data: { hasCompletedOnboarding: true },
      })
    })
  }

  async markOnboardingAsCompleted(userId: string): Promise<void> {
    await this.db.user.update({
      where: { id: userId },
      data: { hasCompletedOnboarding: true },
    })
  }

  async changePassword(userId: string, newPassword: string): Promise<User> {
    const rawUser = await this.db.user.update({
      where: { id: userId },
      data: { passwordHash: newPassword, passwordChangedAt: new Date() },
    })

    return UserMapper.toDomain(rawUser)
  }

  async findManyWithLastWeightLog(): Promise<UserWithLastWeightLog[]> {
    const users = await this.db.user.findMany({
      where: {
        hasCompletedOnboarding: true,
        AND: {
          profile: { isNot: null },
          dietPreference: { isNot: null },
          workoutPreference: { isNot: null },
        },
      },
      include: {
        profile: true,
        weightLogs: {
          orderBy: { date: "desc" },
          take: 1,
        },
      },
    })

    return users.map(({ profile, weightLogs, ...rawUser }) => {
      const [lastWeightLog] = weightLogs

      return {
        user: UserMapper.toDomain(rawUser),
        profile,
        weightLog: lastWeightLog ? WeightLogMapper.toDomain(lastWeightLog) : null,
      }
    })
  }

  async markWeightReminderSent(userId: string, sentAt: Date): Promise<void> {
    await this.db.user.update({
      where: { id: userId },
      data: { lastWeightReminderSentAt: sentAt },
    })
  }

  async delete(userId: string): Promise<void> {
    await this.db.$transaction(async tx => {
      await tx.workoutSession.deleteMany({ where: { userId } })
      await tx.workoutPlan.deleteMany({ where: { userId } })
      await tx.diet.deleteMany({ where: { userId } })
      await tx.user.delete({ where: { id: userId } })
    })
  }

  async findDataExport(userId: string): Promise<UserDataExport | null> {
    const rawUser = await this.db.user.findUnique({
      where: { id: userId },
      include: USER_DATA_EXPORT_INCLUDE,
    })

    return rawUser ? UserDataExportMapper.toExport(rawUser) : null
  }
}
