import { Module } from '@nestjs/common'
import { TransactionRunner } from 'src/infra/database/domain/contracts/transaction.contract'
import { PrismaService } from 'src/infra/database/prisma.service'
import { TransactionService } from 'src/infra/database/providers/transaction.service'
import { TransactionContextService } from 'src/infra/database/providers/transaction-context.service'

@Module({
  exports: [TransactionRunner, PrismaService, TransactionContextService],
  providers: [
    PrismaService,
    TransactionContextService,
    TransactionService,
    {
      provide: TransactionRunner,
      useClass: TransactionService,
    },
  ],
})
export class DatabaseModule {}
