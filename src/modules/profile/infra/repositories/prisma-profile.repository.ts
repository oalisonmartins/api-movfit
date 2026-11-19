import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { Profile } from "../../domain/entities/profile.entity"
import { ProfileRepository } from "../../domain/repositories/profile.repository"
import type { CreateProfileInput } from "../../domain/repositories/types/create-profile.type"
import type { UpdateProfileInput } from "../../domain/repositories/types/update-profile.type"

@Injectable()
export class PrismaProfileRepository extends BaseRepository implements ProfileRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<Profile | null> {
    return this.db.profile.findFirst({
      where: { userId },
    })
  }

  async create(userId: string, input: CreateProfileInput): Promise<Profile> {
    return this.db.profile.create({
      data: {
        userId,
        ...input,
      },
    })
  }

  async update(userId: string, input: UpdateProfileInput): Promise<Profile> {
    return this.db.profile.update({
      where: { userId },
      data: input,
    })
  }
}
