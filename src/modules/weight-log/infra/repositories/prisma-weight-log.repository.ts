import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { retryOnUniqueViolation } from "src/infra/database/retry-on-unique-violation"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { WeightLog } from "../../domain/entities/weight-log.entity"
import { FindLatestWeightLogByUserIdInput } from "../../domain/repositories/types/find-latest-weight-log-by-user-id.type"
import { FindManyWeightLogsByUserIdInput } from "../../domain/repositories/types/find-many-weight-logs-by-user-id.type"
import { UpsertWeightLogInput } from "../../domain/repositories/types/upsert-weight-log.type"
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
    const latestWeightLog = await this.db.weightLog.findFirst({
      where: {
        userId,
      },
      orderBy: {
        date: "desc",
      },
    })

    return latestWeightLog ? WeightLogMapper.toDomain(latestWeightLog) : null
  }

  async findManyByUserId({ userId, range }: FindManyWeightLogsByUserIdInput): Promise<WeightLog[]> {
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

  async upsert({ userId, ...input }: UpsertWeightLogInput): Promise<WeightLog> {
    const upsertedWeightLog = await retryOnUniqueViolation(() =>
      this.db.weightLog.upsert({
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
          weightInKg: input.weightInKg,
        },
      }),
    )

    const latestWeightLog = await this.db.weightLog.findFirst({
      where: {
        userId,
      },
      orderBy: {
        date: "desc",
      },
    })

    if (latestWeightLog?.id === upsertedWeightLog.id) {
      await this.db.profile.update({
        where: {
          userId,
        },
        data: {
          currentWeightInKg: upsertedWeightLog.weightInKg,
        },
      })
    }

    return WeightLogMapper.toDomain(upsertedWeightLog)
  }
}
