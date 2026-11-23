import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { MacroTargetSettings } from "../../domain/entities/macro-target-settings.entity"
import { MacroTargetSettingsRepository } from "../../domain/repositories/macro-target-settings.repository"
import type { UpdateMacroTargetSettingsInput } from "../../domain/repositories/types/macro-target-settings-repository.type"
import { MacroTargetSettingsMapper } from "../mappers/macro-target-settings.mapper"

@Injectable()
export class PrismaMacroTargetSettingsRepository extends BaseRepository implements MacroTargetSettingsRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<MacroTargetSettings | null> {
    const raw = await this.db.macroTargetSettings.findUnique({ where: { userId } })

    return raw ? MacroTargetSettingsMapper.toDomain(raw) : null
  }

  async upsert({ userId, ...data }: UpdateMacroTargetSettingsInput): Promise<MacroTargetSettings> {
    const raw = await this.db.macroTargetSettings.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    })

    return MacroTargetSettingsMapper.toDomain(raw)
  }

  async findUserIdsAllowingSuggestions(): Promise<string[]> {
    const rows = await this.db.macroTargetSettings.findMany({
      where: { allowsEvolutionSuggestions: true },
      select: { userId: true },
    })

    return rows.map(row => row.userId)
  }
}
