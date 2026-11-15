import { User as PrismaUser } from "generated/prisma/client"
import { User } from "../../domain/entities/user.entity"

export class UserMapper {
  static toDomain(rawUser: PrismaUser): User {
    return {
      id: rawUser.id,
      name: rawUser.name,
      email: rawUser.email,
      passwordHash: rawUser.passwordHash,
      hasCompletedOnboarding: rawUser.hasCompletedOnboarding,
      lastWeightReminderSentAt: rawUser.lastWeightReminderSentAt,
      passwordChangedAt: rawUser.passwordChangedAt,
      createdAt: rawUser.createdAt,
      updatedAt: rawUser.updatedAt,
    }
  }
}
