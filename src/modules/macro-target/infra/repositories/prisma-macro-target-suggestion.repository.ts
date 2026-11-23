import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { MacroTargetSuggestion } from "../../domain/entities/macro-target-suggestion.entity"
import { MacroTargetSuggestionRepository } from "../../domain/repositories/macro-target-suggestion.repository"
import type {
  CreateMacroTargetSuggestionInput,
  FindMacroTargetSuggestionInput,
  RespondMacroTargetSuggestionInput,
} from "../../domain/repositories/types/macro-target-suggestion-repository.type"
import { MacroTargetSuggestionMapper } from "../mappers/macro-target-suggestion.mapper"

@Injectable()
export class PrismaMacroTargetSuggestionRepository extends BaseRepository implements MacroTargetSuggestionRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findPending(userId: string): Promise<MacroTargetSuggestion | null> {
    const raw = await this.db.macroTargetSuggestion.findFirst({ where: { userId, status: "PENDING" } })

    return raw ? MacroTargetSuggestionMapper.toDomain(raw) : null
  }

  async findOne({ userId, suggestionId }: FindMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null> {
    const raw = await this.db.macroTargetSuggestion.findFirst({ where: { id: suggestionId, userId } })

    return raw ? MacroTargetSuggestionMapper.toDomain(raw) : null
  }

  async findLatest(userId: string): Promise<MacroTargetSuggestion | null> {
    const raw = await this.db.macroTargetSuggestion.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    })

    return raw ? MacroTargetSuggestionMapper.toDomain(raw) : null
  }

  async create(input: CreateMacroTargetSuggestionInput): Promise<MacroTargetSuggestion> {
    const raw = await this.db.macroTargetSuggestion.create({ data: input })

    return MacroTargetSuggestionMapper.toDomain(raw)
  }

  async accept({
    userId,
    suggestionId,
    respondedAt,
  }: RespondMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null> {
    return this.db.$transaction(async tx => {
      const { count } = await tx.macroTargetSuggestion.updateMany({
        where: { id: suggestionId, userId, status: "PENDING" },
        data: { status: "ACCEPTED", respondedAt },
      })

      if (count === 0) {
        return null
      }

      const raw = await tx.macroTargetSuggestion.findUniqueOrThrow({ where: { id: suggestionId } })

      const calibration = { calibrationAdjustmentInKcal: raw.suggestedAdjustmentInKcal, calibratedAt: respondedAt }

      await tx.macroTargetSettings.upsert({
        where: { userId },
        create: { userId, ...calibration },
        update: calibration,
      })

      return MacroTargetSuggestionMapper.toDomain(raw)
    })
  }

  async reject({
    userId,
    suggestionId,
    respondedAt,
  }: RespondMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null> {
    const { count } = await this.db.macroTargetSuggestion.updateMany({
      where: { id: suggestionId, userId, status: "PENDING" },
      data: { status: "REJECTED", respondedAt },
    })

    if (count === 0) {
      return null
    }

    const raw = await this.db.macroTargetSuggestion.findUniqueOrThrow({ where: { id: suggestionId } })

    return MacroTargetSuggestionMapper.toDomain(raw)
  }

  async expirePendingCreatedBefore(date: Date): Promise<void> {
    await this.db.macroTargetSuggestion.updateMany({
      where: { status: "PENDING", createdAt: { lt: date } },
      data: { status: "EXPIRED" },
    })
  }
}
