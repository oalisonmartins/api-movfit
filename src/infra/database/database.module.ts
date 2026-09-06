import { Module } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { TransactionService } from "src/infra/database/services/transaction.service"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"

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
