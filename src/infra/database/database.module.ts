import { Module } from "@nestjs/common";
import { TransactionRunner } from "src/infra/database/contracts/transaction.contract";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { TransactionService } from "src/infra/database/services/transaction.service";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";

@Module({
  providers: [
    PrismaService,
    TransactionContextService,
    TransactionService,
    {
      provide: TransactionRunner,
      useClass: TransactionService,
    },
  ],
  exports: [TransactionRunner, PrismaService, TransactionContextService],
})
export class DatabaseModule {}
