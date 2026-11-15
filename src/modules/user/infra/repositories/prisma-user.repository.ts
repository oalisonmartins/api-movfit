import { Injectable } from "@nestjs/common"
import { User } from "generated/prisma/client"
import { UserUpdateInput } from "generated/prisma/models"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { CreateUserInput } from "../../application/types/create-user.type"
import {
  UserWithLastWeightLogHttpOutput,
  UserWithLastWeightLogPresenter,
} from "../../http/presenters/user-with-last-weight-log.presenter"

@Injectable()
export class PrismaUserRepository extends BaseRepository implements UserRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async create(input: CreateUserInput): Promise<User> {
    return await this.db.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: input.password,
      },
    })
  }

  async findOneById(userId: string): Promise<User | null> {
    return await this.db.user.findUnique({
      where: { id: userId },
    })
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return await this.db.user.findUnique({
      where: { email },
    })
  }

  async update(userId: string, input: UserUpdateInput): Promise<User> {
    return await this.db.user.update({
      where: { id: userId },
      data: input,
    })
  }

  async changePassword(userId: string, newPassword: string): Promise<User> {
    return await this.db.user.update({
      where: { id: userId },
      data: { passwordHash: newPassword, passwordChangedAt: new Date() },
    })
  }

  async findManyWithLastWeightLog(): Promise<UserWithLastWeightLogHttpOutput[]> {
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

    return users.map(user =>
      UserWithLastWeightLogPresenter.toHttp({
        user,
        profile: user.profile,
        weightLog: user.weightLogs[0] ?? null,
      }),
    )
  }

  async markWeightReminderSent(userId: string, sentAt: Date): Promise<void> {
    await this.db.user.update({
      where: { id: userId },
      data: { lastWeightReminderSentAt: sentAt },
    })
  }
}
