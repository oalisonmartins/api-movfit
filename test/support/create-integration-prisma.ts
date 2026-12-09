import { ConfigService } from "@nestjs/config"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

export function createIntegrationPrisma() {
  const prisma = new PrismaService(new ConfigService({ DATABASE_URL: process.env.DATABASE_URL }))

  return { prisma, transactionContext: new TransactionContextService() }
}
