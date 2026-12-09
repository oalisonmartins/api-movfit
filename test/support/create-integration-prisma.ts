import { ConfigService } from "@nestjs/config"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"

export function createIntegrationPrisma() {
  const databaseUrl = process.env.TEST_DATABASE_URL

  if (!databaseUrl) {
    throw new Error("Defina TEST_DATABASE_URL para rodar os testes de integração.")
  }

  const prisma = new PrismaService(
    new ConfigService({
      DATABASE_URL: databaseUrl,
    }),
  )

  return {
    prisma,
    transactionContext: new TransactionContextService(),
  }
}
