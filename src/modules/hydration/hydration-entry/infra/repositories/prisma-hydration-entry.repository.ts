import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"

import { HydrationEntry } from "../../domain/entities/hydration-entry.entity"
import { CreateHydrationEntryInput } from "../../domain/repositories/types/create-hydration-entry.type"
import { DeleteHydrationEntryInput } from "../../domain/repositories/types/delete-hydration-entry.type"
import { FindManyHydrationEntryInput } from "../../domain/repositories/types/find-many-hydration-entry.type"
import { FindOneHydrationEntryInput } from "../../domain/repositories/types/find-one-hydration-entry.type"
import { UpdateHydrationEntryInput } from "../../domain/repositories/types/update-hydration-entry.type"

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
          userId: input.userId,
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

  async delete(input: DeleteHydrationEntryInput): Promise<HydrationEntry> {
    return this.db.$transaction(async tx => {
      const deletedHydrationEntry = await tx.hydrationEntry.delete({
        where: {
          id: input.hydrationEntryId,
          hydrationLogId: input.hydrationLogId,
          userId: input.userId,
        },
      })

      await tx.hydrationLog.update({
        where: {
          id: input.hydrationLogId,
          userId: input.userId,
        },
        data: {
          totalConsumedInMl: {
            decrement: deletedHydrationEntry.amountInMl,
          },
        },
      })

      return deletedHydrationEntry
    })
  }

  async update(input: UpdateHydrationEntryInput): Promise<HydrationEntry> {
    return this.db.$transaction(async tx => {
      // Trava os registros do dia (em ordem fixa, contra deadlock) antes de ler a quantidade anterior, para
      // que atualizações simultâneas somem sobre o valor já gravado e o total siga igual à soma das entradas.
      for (const hydrationLogId of [...new Set([input.fromHydrationLogId, input.toHydrationLogId])].sort()) {
        await tx.hydrationLog.update({
          where: { id: hydrationLogId, userId: input.userId },
          data: { totalConsumedInMl: { increment: 0 } },
        })
      }

      const currentHydrationEntry = await tx.hydrationEntry.findFirstOrThrow({
        where: { id: input.hydrationEntryId, hydrationLogId: input.fromHydrationLogId, userId: input.userId },
      })

      const amountInMl = input.amountInMl ?? currentHydrationEntry.amountInMl

      const updatedHydrationEntry = await tx.hydrationEntry.update({
        where: { id: input.hydrationEntryId },
        data: { hydrationLogId: input.toHydrationLogId, amountInMl, consumedAt: input.consumedAt },
      })

      if (input.fromHydrationLogId === input.toHydrationLogId) {
        await tx.hydrationLog.update({
          where: { id: input.toHydrationLogId, userId: input.userId },
          data: { totalConsumedInMl: { increment: amountInMl - currentHydrationEntry.amountInMl } },
        })

        return updatedHydrationEntry
      }

      await tx.hydrationLog.update({
        where: { id: input.fromHydrationLogId, userId: input.userId },
        data: { totalConsumedInMl: { decrement: currentHydrationEntry.amountInMl } },
      })

      await tx.hydrationLog.update({
        where: { id: input.toHydrationLogId, userId: input.userId },
        data: { totalConsumedInMl: { increment: amountInMl } },
      })

      return updatedHydrationEntry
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
        hydrationLogId: { in: input.hydrationLogIds },
      },
      orderBy: {
        consumedAt: "desc",
      },
    })
  }
}
