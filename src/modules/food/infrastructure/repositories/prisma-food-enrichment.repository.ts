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
import { LocalizedFoodNamesMapper } from "../mappers/localized-food-names.mapper"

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
      take: limit,
      where: {
        enrichmentVersion: { lt: version },
      },
      orderBy: { id: "asc" },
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

    return rawFoods.map(({ name, ...food }) => ({
      ...food,
      names: LocalizedFoodNamesMapper.toLocalizedFoodNames(name),
    }))
  }

  async saveMany(input: SaveFoodEnrichmentInput[]): Promise<void> {
    if (input.length === 0) {
      return
    }

    const foodIds = input.map(item => item.foodId)

    const foodsWithCatalogPortion = await this.db.foodPortion.findMany({
      where: {
        foodId: { in: foodIds },
        source: { not: "REFERENCE" },
      },
      select: {
        foodId: true,
      },
      distinct: ["foodId"],
    })

    const foodIdsWithCatalogPortion = new Set(foodsWithCatalogPortion.map(portion => portion.foodId))
    const updateGroups = new Map<string, SaveFoodEnrichmentInput[]>()

    for (const item of input) {
      const key = JSON.stringify([item.category, [...item.tags].sort(), item.isHidden, item.hiddenReason, item.version])
      updateGroups.set(key, [...(updateGroups.get(key) ?? []), item])
    }

    await this.db.$transaction(
      async tx => {
        for (const [, items] of updateGroups) {
          const [{ category, tags, isHidden, hiddenReason, version }] = items

          await tx.food.updateMany({
            where: {
              id: {
                in: items.map(item => item.foodId),
              },
            },
            data: {
              category,
              tags,
              isHidden,
              hiddenReason,
              enrichmentVersion: version,
            },
          })
        }

        await tx.foodPortion.deleteMany({
          where: {
            foodId: { in: foodIds },
            source: "REFERENCE",
          },
        })

        await tx.foodPortion.createMany({
          skipDuplicates: true,
          data: input.flatMap(item => {
            return item.referencePortions.map(portion => ({
              ...portion,
              isDefault: portion.isDefault && !foodIdsWithCatalogPortion.has(item.foodId),
              foodId: item.foodId,
              source: "REFERENCE" as const,
            }))
          }),
        })
      },
      { timeout: 30_000 },
    )
  }
}
