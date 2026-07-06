import { Injectable } from "@nestjs/common";
import { TransactionClient } from "generated/prisma/internal/prismaNamespace";
import { TransactionRunner } from "src/infra/database/contracts/transaction.contract";
import { PrismaService } from "src/infra/database/prisma/prisma.service";

import { TransactionContextService } from "./transaction-context.service";

@Injectable()
export class TransactionService implements TransactionRunner {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transactionContext: TransactionContextService
  ) {}

  async run<T>(callback: (tx: TransactionClient) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      return this.transactionContext.run(tx, () => callback(tx));
    });
  }
}
