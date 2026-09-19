import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { CreateBodyMeasurementLogInput } from "../../domain/repositories/types/create-body-measurement-log.type"
import { FindManyBodyMeasurementLogsByUserIdInput } from "../../domain/repositories/types/find-many-body-measurement-logs.type"
import {
  FindLatestBodyMeasurementLogInput,
  FindOneBodyMeasurementLogByDateInput,
} from "../../domain/repositories/types/find-one-body-measurement-log.type"
import { BodyMeasurementLogMapper } from "../mappers/body-measurement-log.mapper"

@Injectable()
export class PrismaBodyMeasurementLogRepository extends BaseRepository implements BodyMeasurementLogRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOneByDate({ userId, date }: FindOneBodyMeasurementLogByDateInput): Promise<BodyMeasurementLog | null> {
    const raw = await this.db.bodyMeasurementLog.findUnique({
      where: {
        userId_date: {
          userId,
          date,
        },
      },
      include: {
        bodyMeasurementEntries: true,
      },
    })

    if (!raw) return null

    return BodyMeasurementLogMapper.toDomain(raw)
  }

  async findLatestByUserId({ userId }: FindLatestBodyMeasurementLogInput): Promise<BodyMeasurementLog | null> {
    const raw = await this.db.bodyMeasurementLog.findFirst({
      where: {
        userId,
      },
      orderBy: {
        date: "desc",
      },
      include: {
        bodyMeasurementEntries: true,
      },
    })

    if (!raw) return null

    return BodyMeasurementLogMapper.toDomain(raw)
  }

  async findManyByUserId({
    userId,
    muscles,
    range,
  }: FindManyBodyMeasurementLogsByUserIdInput): Promise<BodyMeasurementLog[]> {
    const muscleFilter = muscles ? { muscle: { in: muscles } } : {}

    const raw = await this.db.bodyMeasurementLog.findMany({
      where: {
        userId,
        date: {
          gte: range?.from,
          lte: range?.to,
        },
        bodyMeasurementEntries: {
          some: muscleFilter,
        },
      },
      orderBy: {
        date: "asc",
      },
      include: {
        bodyMeasurementEntries: {
          where: muscleFilter,
        },
      },
    })

    return raw.map(BodyMeasurementLogMapper.toDomain)
  }

  async upsert({ userId, date, measurements }: CreateBodyMeasurementLogInput): Promise<BodyMeasurementLog> {
    const raw = await this.db.bodyMeasurementLog.upsert({
      where: {
        userId_date: {
          userId,
          date,
        },
      },
      create: {
        userId,
        date,
        bodyMeasurementEntries: {
          create: measurements.map(measurement => ({
            userId,
            muscle: measurement.muscle,
            valueInCm: measurement.valueInCm,
          })),
        },
      },
      update: {
        bodyMeasurementEntries: {
          create: measurements.map(measurement => ({
            userId,
            muscle: measurement.muscle,
            valueInCm: measurement.valueInCm,
          })),
        },
      },
      include: {
        bodyMeasurementEntries: true,
      },
    })

    return BodyMeasurementLogMapper.toDomain(raw)
  }
}
