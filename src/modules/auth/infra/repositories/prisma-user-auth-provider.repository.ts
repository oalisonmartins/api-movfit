import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { UserAuthProvider } from "../../domain/entities/user-auth-provider.entity"
import type {
  CreateUserAuthProviderInput,
  FindUserAuthProviderInput,
} from "../../domain/repositories/types/user-auth-provider-repository.type"
import { UserAuthProviderRepository } from "../../domain/repositories/user-auth-provider.repository"
import { UserAuthProviderMapper } from "../mappers/user-auth-provider.mapper"

@Injectable()
export class PrismaUserAuthProviderRepository extends BaseRepository implements UserAuthProviderRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne({ provider, providerUserId }: FindUserAuthProviderInput): Promise<UserAuthProvider | null> {
    const rawUserAuthProvider = await this.db.userAuthProvider.findUnique({
      where: { provider_providerUserId: { provider, providerUserId } },
    })

    return rawUserAuthProvider ? UserAuthProviderMapper.toDomain(rawUserAuthProvider) : null
  }

  async create(input: CreateUserAuthProviderInput): Promise<UserAuthProvider> {
    const rawUserAuthProvider = await this.db.userAuthProvider.create({
      data: {
        userId: input.userId,
        provider: input.provider,
        providerUserId: input.providerUserId,
      },
    })

    return UserAuthProviderMapper.toDomain(rawUserAuthProvider)
  }
}
