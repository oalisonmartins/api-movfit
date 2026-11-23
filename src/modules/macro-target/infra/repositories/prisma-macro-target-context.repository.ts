import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { MacroTargetContextRepository } from "../../domain/repositories/macro-target-context.repository"
import type {
  FindMacroTargetContextInput,
  MacroTargetBodyMeasurements,
  MacroTargetContext,
} from "../../domain/repositories/types/macro-target-context.type"
import { MacroTargetSettingsMapper } from "../mappers/macro-target-settings.mapper"

const BODY_FAT_SITES = ["NECK", "WAIST", "ABDOMEN", "HIPS"] as const

@Injectable()
export class PrismaMacroTargetContextRepository extends BaseRepository implements MacroTargetContextRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findContext({
    userId,
    measurementsSince,
    stepsSince,
  }: FindMacroTargetContextInput): Promise<MacroTargetContext> {
    const [healthProfile, measurementEntries, dailySteps, settings] = await Promise.all([
      this.db.healthProfile.findUnique({
        where: { userId },
        select: { reproductiveStatus: true, pregnancyDueDate: true, hasDiabetes: true, hasKidneyDisease: true },
      }),
      this.db.bodyMeasurementEntry.findMany({
        where: {
          userId,
          site: { in: [...BODY_FAT_SITES] },
          bodyMeasurementLog: { date: { gte: measurementsSince } },
        },
        select: { site: true, valueInCm: true },
        orderBy: { bodyMeasurementLog: { date: "desc" } },
      }),
      this.db.dailyStepCount.findMany({
        where: { userId, date: { gte: stepsSince } },
        select: { date: true, steps: true },
        orderBy: { date: "asc" },
      }),
      this.db.macroTargetSettings.findUnique({ where: { userId } }),
    ])

    // As entradas vêm da mais recente para a mais antiga: a primeira de cada ponto é a última medida.
    const latestBySite = new Map<string, number>()
    for (const entry of measurementEntries) {
      if (!latestBySite.has(entry.site)) latestBySite.set(entry.site, entry.valueInCm)
    }

    const bodyMeasurements: MacroTargetBodyMeasurements = {
      neckInCm: latestBySite.get("NECK") ?? null,
      waistInCm: latestBySite.get("WAIST") ?? null,
      abdomenInCm: latestBySite.get("ABDOMEN") ?? null,
      hipsInCm: latestBySite.get("HIPS") ?? null,
    }

    return {
      healthProfile,
      bodyMeasurements,
      dailySteps,
      settings: settings ? MacroTargetSettingsMapper.toDomain(settings) : null,
    }
  }
}
