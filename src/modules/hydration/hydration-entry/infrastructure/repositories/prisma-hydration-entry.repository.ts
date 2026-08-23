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

  async create(userId: string, input: CreateHydrationEntryData): Promise<HydrationEntry> {
    return this.db.$transaction(async tx => {
      const createdHydrationEntry = await tx.hydrationEntry.create({
        data: {
          userId,
          amountInMl: input.amountConsumedInMl,
          hydrationLogId: input.hydrationLogId,
          consumedAt: input.consumedAt,
        },
      })

      await tx.hydrationLog.update({
        where: {
          id: input.hydrationLogId,
          userId_date: {
            userId,
            date: input.consumedAt,
          },
        },
        data: {
          totalConsumedInMl: {
            increment: createdHydrationEntry.amountInMl,
          },
        },
      })

      return createdHydrationEntry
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
