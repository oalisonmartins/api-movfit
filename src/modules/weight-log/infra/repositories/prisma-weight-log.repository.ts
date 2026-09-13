import { Injectable } from "@nestjs/common"
import { WeightLog } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { WeightLog as WeightLogEntity } from "../../domain/entities/weight-log.entity"
import { CreateWeightLogInput } from "../../domain/repositories/types/create-weight-log.type"
import { FindLatestWeightLogByUserIdInput } from "../../domain/repositories/types/find-latest-weight-log-by-user-id.type"
import { FindManyWeightLogsByUserIdInput } from "../../domain/repositories/types/find-many-weight-logs-by-user-id.type"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { WeightLogMapper } from "../mappers/weight-log.mapper"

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

  async findManyByUserId({ userId, range }: FindManyWeightLogsByUserIdInput): Promise<WeightLogEntity[]> {
    const raw = await this.db.weightLog.findMany({
      where: {
        userId,
        date: {
          gte: range?.from,
          lte: range?.to,
        },
      },
      orderBy: {
        date: "asc",
      },
    })

    return raw.map(WeightLogMapper.toDomain)
  }

  async create({ userId, ...input }: CreateWeightLogInput): Promise<WeightLog> {
    return this.db.weightLog.upsert({
      where: {
        userId_date: {
          userId,
          date: input.date,
        },
      },
      create: {
        userId,
        date: input.date,
        weightInKg: input.weightInKg,
      },
      update: {
        date: input.date,
        weightInKg: input.weightInKg,
      },
    })
  }
}
