import { Injectable } from "@nestjs/common";
import { HydrationEntry } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository";

import { AddHydrationEntryInput } from "../../application/types/add-hydration-entry.type";

@Injectable()
export class PrismaHydrationEntryRepository extends BaseRepository implements HydrationEntryRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionService: TransactionContextService
  ) {
    super(prisma, transactionService);
  }

  async create(userId: string, input: AddHydrationEntryInput): Promise<HydrationEntry> {
    return await this.db.$transaction(async (tx) => {
      const hydrationEntry = await tx.hydrationEntry.create({
        data: {
          userId,
          amountInMl: input.amountConsumedInMl,
          hydrationLogId: input.hydrationLogId,
          consumedAt: input.consumedAt,
        },
      });

      await tx.hydrationLog.update({
        where: {
          userId_date: {
            userId,
            date: input.consumedAt,
          },
          id: input.hydrationLogId,
        },
        data: {
          totalConsumedInMl: {
            increment: hydrationEntry.amountInMl,
          },
        },
      });

      return hydrationEntry;
    });
  }

  async findMany(hydrationLogId: string, userId: string): Promise<HydrationEntry[]> {
    return this.db.hydrationEntry.findMany({
      where: {
        hydrationLogId,
        userId,
      },
      orderBy: { consumedAt: "desc" },
    });
  }
}
