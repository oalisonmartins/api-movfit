import { Injectable } from "@nestjs/common"
import { WeightLog } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { CreateWeightLogInput } from "../../domain/repositories/types/create-weight-log.type"
import { FindLatestWeightLogByUserIdInput } from "../../domain/repositories/types/find-latest-weight-log-by-user-id.type"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"

@Injectable()
export class PrismaWeightLogRepository extends BaseRepository implements WeightLogRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findLatestByUserId({ userId }: FindLatestWeightLogByUserIdInput): Promise<WeightLog | null> {
    return this.db.weightLog.findFirst({
      where: {
        userId,
      },
      orderBy: {
        date: "desc",
      },
    })
  }

  async create({ userId, ...input }: CreateWeightLogInput): Promise<WeightLog> {
    return this.db.weightLog.create({
      data: {
        userId,
        date: input.date,
        weightInKg: input.weightInKg,
      },
    })
  }
}
