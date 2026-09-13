import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"

import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"
import { CreateHydrationEntryInput } from "../../domain/repositories/types/create-hydration-entry.type"
import { FindManyHydrationEntryInput } from "../../domain/repositories/types/find-many-hydration-entry.type"
import { FindOneHydrationEntryInput } from "../../domain/repositories/types/find-one-hydration-entry.type"

@Injectable()
export class PrismaHydrationEntryRepository extends BaseRepository implements HydrationEntryRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionService: TransactionContextService,
  ) {
    super(prisma, transactionService)
  }

  async create(input: CreateHydrationEntryInput): Promise<HydrationEntry> {
    return this.db.$transaction(async tx => {
      const createdHydrationEntry = await tx.hydrationEntry.create({
        data: {
          userId: input.userId,
          amountInMl: input.amountInMl,
          hydrationLogId: input.hydrationLogId,
          consumedAt: input.consumedAt,
        },
      })

      await tx.hydrationLog.update({
        where: {
          id: input.hydrationLogId,
          userId_date: {
            userId: input.userId,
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

  async findOne(input: FindOneHydrationEntryInput): Promise<HydrationEntry | null> {
    return this.db.hydrationEntry.findFirst({
      where: {
        id: input.id,
        userId: input.userId,
        hydrationLogId: input.hydrationLogId,
      },
    })
  }

  async findMany(input: FindManyHydrationEntryInput): Promise<HydrationEntry[]> {
    return this.db.hydrationEntry.findMany({
      where: {
        userId: input.userId,
        hydrationLogId: input.hydrationLogId,
      },
      orderBy: {
        consumedAt: "desc",
      },
    })
  }
}
