import { Injectable } from "@nestjs/common";
import { HydrationLog } from "generated/prisma/client";
import { HydrationLogInclude } from "generated/prisma/models";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";
import { HydrationLogWithEntries } from "src/modules/hydration/hydration-log/application/types/log-with-entries.types";
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository";

@Injectable()
export class PrismaHydrationLogRepository extends BaseRepository implements HydrationLogRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionService: TransactionContextService
  ) {
    super(prisma, transactionService);
  }

  async create(userId: string, input: { dailyGoalInMl: number; date: Date }): Promise<HydrationLog> {
    return this.db.hydrationLog.create({
      data: {
        userId,
        dailyGoalInMl: input.dailyGoalInMl,
        date: input.date,
      },
    });
  }

  async findOne(userId: string, date?: Date): Promise<HydrationLog | null> {
    return this.db.hydrationLog.findFirst({
      where: {
        userId,
        ...(date !== undefined && { date }),
      },
    });
  }

  async findOneWith(
    userId: string,
    include: HydrationLogInclude,
    date?: Date
  ): Promise<HydrationLogWithEntries | null> {
    return this.db.hydrationLog.findFirst({
      where: { userId, date },
      include,
    });
  }

  async findMany(userId: string, from: Date, to: Date): Promise<HydrationLogWithEntries[] | null> {
    return this.db.hydrationLog.findMany({
      where: {
        userId,
        date: {
          gte: from,
          lte: to,
        },
      },
      include: {
        hydrationEntries: {
          orderBy: {
            consumedAt: "desc",
          },
        },
      },
    });
  }
}
