import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { FoodEnrichmentRepository } from "../../domain/repositories/food-enrichment.repository"
import type {
  FindFoodsPendingEnrichmentInput,
  FoodPendingEnrichment,
  SaveFoodEnrichmentInput,
} from "../../domain/repositories/types/food-enrichment.type"
import { toLocalizedFoodNames } from "../mappers/localized-food-names.mapper"

@Injectable()
export class PrismaFoodEnrichmentRepository extends BaseRepository implements FoodEnrichmentRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findPending({ version, limit }: FindFoodsPendingEnrichmentInput): Promise<FoodPendingEnrichment[]> {
    const rawFoods = await this.db.food.findMany({
      where: { enrichmentVersion: { lt: version } },
      orderBy: { id: "asc" },
      take: limit,
      select: {
        id: true,
        source: true,
        externalId: true,
        name: true,
        caloriesPer100g: true,
        proteinsPer100g: true,
        carbohydratesPer100g: true,
        fatsPer100g: true,
        totalSugarsPer100g: true,
        addedSugarsPer100g: true,
      },
    })

    return rawFoods.map(({ name, ...food }) => ({ ...food, names: toLocalizedFoodNames(name) }))
  }

  async saveMany(input: SaveFoodEnrichmentInput[]): Promise<void> {
    if (input.length === 0) return

    const foodIds = input.map(item => item.foodId)

    // Quem já tem a porção do rótulo (Open Food Facts) mantém ela como padrão; as de referência entram como alternativas.
    const foodsWithCatalogPortion = await this.db.foodPortion.findMany({
      where: { foodId: { in: foodIds }, source: { not: "REFERENCE" } },
      select: { foodId: true },
      distinct: ["foodId"],
    })
    const foodIdsWithCatalogPortion = new Set(foodsWithCatalogPortion.map(portion => portion.foodId))

    await this.prisma.$transaction([
      ...input.map(item =>
        this.prisma.food.update({
          where: { id: item.foodId },
          data: {
            category: item.category,
            tags: item.tags,
            isHidden: item.isHidden,
            hiddenReason: item.hiddenReason,
            enrichmentVersion: item.version,
          },
        }),
      ),
      this.prisma.foodPortion.deleteMany({ where: { foodId: { in: foodIds }, source: "REFERENCE" } }),
      this.prisma.foodPortion.createMany({
        data: input.flatMap(item =>
          item.referencePortions.map(portion => ({
            ...portion,
            isDefault: portion.isDefault && !foodIdsWithCatalogPortion.has(item.foodId),
            foodId: item.foodId,
            source: "REFERENCE" as const,
          })),
        ),
        // Uma medida do rótulo (Open Food Facts) na mesma unidade tem prioridade sobre a de referência.
        skipDuplicates: true,
      }),
    ])
  }
}
