import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"

import { CreateHydrationEntryData } from "../../application/types/create-hydration-entry.type"
import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"

@Injectable()
export class PrismaHydrationEntryRepository extends BaseRepository implements HydrationEntryRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionService: TransactionContextService,
  ) {
    super(prisma, transactionService)
  }

  async create(userId: string, data: CreateHydrationEntryData): Promise<HydrationEntry> {
    return await this.db.$transaction(async tx => {
      const hydrationEntry = await tx.hydrationEntry.create({
        data: {
          userId,
          amountInMl: data.amountConsumedInMl,
          hydrationLogId: data.hydrationLogId,
          consumedAt: data.consumedAt,
        },
      })

      await tx.hydrationLog.update({
        where: {
          id: data.hydrationLogId,
          userId_date: {
            userId,
            date: data.consumedAt,
          },
        },
        data: {
          totalConsumedInMl: {
            increment: hydrationEntry.amountInMl,
          },
        },
      })

      return hydrationEntry
    })
  }

  async findOne(hydrationLogId: string, userId: string): Promise<HydrationEntry | null> {
    return this.db.hydrationEntry.findFirst({
      where: {
        userId,
        hydrationLogId,
      },
    })
  }

  async findMany(hydrationLogId: string, userId: string): Promise<HydrationEntry[]> {
    return this.db.hydrationEntry.findMany({
      where: {
        hydrationLogId,
        userId,
      },
      orderBy: { consumedAt: "desc" },
    })
  }
}
