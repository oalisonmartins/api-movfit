import type { UserAuthProvider as PrismaUserAuthProvider } from "generated/prisma/client"
import type { UserAuthProvider } from "../../domain/entities/user-auth-provider.entity"

export class UserAuthProviderMapper {
  static toDomain(rawUserAuthProvider: PrismaUserAuthProvider): UserAuthProvider {
    return {
      id: rawUserAuthProvider.id,
      userId: rawUserAuthProvider.userId,
      provider: rawUserAuthProvider.provider,
      providerUserId: rawUserAuthProvider.providerUserId,
      createdAt: rawUserAuthProvider.createdAt,
      updatedAt: rawUserAuthProvider.updatedAt,
    }
  }
}
