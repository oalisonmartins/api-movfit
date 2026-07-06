import type { PrismaService } from "src/infra/database/prisma/prisma.service";
import type { TransactionContextService } from "src/infra/database/services/transaction-context.service";

export abstract class BaseRepository {
  constructor(
    protected readonly prisma: PrismaService,
    protected readonly transactionContext: TransactionContextService
  ) {}

  protected get db() {
    return this.transactionContext.get() ?? this.prisma;
  }
}
