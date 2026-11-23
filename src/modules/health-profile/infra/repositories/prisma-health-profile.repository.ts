import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { HealthProfile } from "../../domain/entities/health-profile.entity"
import { HealthProfileRepository } from "../../domain/repositories/health-profile.repository"
import type { UpsertHealthProfileInput } from "../../domain/repositories/types/upsert-health-profile.type"

@Injectable()
export class PrismaHealthProfileRepository extends BaseRepository implements HealthProfileRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<HealthProfile | null> {
    return this.db.healthProfile.findUnique({ where: { userId } })
  }

  async upsert({ userId, ...data }: UpsertHealthProfileInput): Promise<HealthProfile> {
    return this.db.healthProfile.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    })
  }

  async delete(userId: string): Promise<void> {
    await this.db.healthProfile.deleteMany({ where: { userId } })
  }
}
