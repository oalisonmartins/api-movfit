import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { CreateDietPreferenceInput } from "../../application/types/create-diet-preference.type"
import type { UpdateDietPreferenceInput } from "../../application/types/update-diet-preference.type"
import type { DietPreference } from "../../domain/entities/diet-preference.entity"
import { DietPreferenceRepository } from "../../domain/repositories/diet-preference.repository"

@Injectable()
export class PrismaDietPreferenceRepository extends BaseRepository implements DietPreferenceRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<DietPreference | null> {
    return this.db.dietPreference.findUnique({
      where: { userId },
    })
  }

  async create(userId: string, input: CreateDietPreferenceInput): Promise<DietPreference> {
    return this.db.dietPreference.create({
      data: {
        userId,
        ...input,
      },
    })
  }

  async update(userId: string, input: UpdateDietPreferenceInput): Promise<DietPreference> {
    return this.db.dietPreference.update({
      where: { userId },
      data: input,
    })
  }
}
