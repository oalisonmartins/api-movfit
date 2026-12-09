import { Injectable } from "@nestjs/common"
import type { FoodSource } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { FOOD_ENRICHMENT_VERSION } from "src/modules/food/domain/constants/food-enrichment.constant"
import { MealPlannerFoodRepository } from "../../domain/repositories/meal-planner-food.repository"
import type {
  FindPlannerFoodsInput,
  FindSuggestionCandidatesInput,
  PlannerFood,
  SuggestionCandidate,
} from "../../domain/repositories/types/planner-food.type"
import { toPlannerFood } from "../mappers/planner-food.mapper"

/** Teto do catálogo genérico carregado por pedido (a TACO inteira tem ~600 alimentos). */
const MAX_CATALOG_CANDIDATES = 600

/** Alimentos do histórico considerados (os mais usados). */
const MAX_HISTORY_CANDIDATES = 100

/**
 * Base genérica de sugestões por idioma: a TACO tem nomes em português; para os outros idiomas, os alimentos do USDA
 * (em inglês) são os únicos genéricos com nome legível, como na listagem de alimentos.
 */
/** Em português, a TACO e os alimentos médios das variedades dela; nos outros idiomas, a USDA. */
const resolveCatalogSources = (language: string): FoodSource[] => (language === "pt" ? ["TACO", "GENERIC"] : ["USDA"])

@Injectable()
export class PrismaMealPlannerFoodRepository extends BaseRepository implements MealPlannerFoodRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findManyByIds({ language, foodIds }: FindPlannerFoodsInput): Promise<PlannerFood[]> {
    if (foodIds.length === 0) return []

    const rawFoods = await this.db.food.findMany({ where: { id: { in: foodIds } }, include: { portions: true } })

    return rawFoods.map(rawFood => toPlannerFood(rawFood, language))
  }

  async findSuggestionCandidates({
    language,
    userId,
    categories,
    excludedTags,
    usedSince,
  }: FindSuggestionCandidatesInput): Promise<SuggestionCandidate[]> {
    const timesUsedByFoodId = await this.countFoodUsage(userId, usedSince)
    const historyFoodIds = [...timesUsedByFoodId.entries()]
      .sort(([, first], [, second]) => second - first)
      .slice(0, MAX_HISTORY_CANDIDATES)
      .map(([foodId]) => foodId)

    const [catalogFoods, historyFoods] = await Promise.all([
      this.db.food.findMany({
        where: {
          source: { in: resolveCatalogSources(language) },
          enrichmentVersion: { gte: FOOD_ENRICHMENT_VERSION },
          isHidden: false,
          category: { in: categories },
          ...(excludedTags.length > 0 ? { NOT: { tags: { hasSome: excludedTags } } } : {}),
        },
        include: { portions: true },
        orderBy: { id: "asc" },
        take: MAX_CATALOG_CANDIDATES,
      }),
      historyFoodIds.length > 0
        ? // Variedade oculta do histórico (ex.: maçã Fuji) não é sugerida: o alimento médio entra pelo catálogo.
          this.db.food.findMany({ where: { id: { in: historyFoodIds }, isHidden: false }, include: { portions: true } })
        : Promise.resolve([]),
    ])

    const foodsById = new Map([...catalogFoods, ...historyFoods].map(rawFood => [rawFood.id, rawFood]))

    return [...foodsById.values()].map(rawFood => ({
      food: toPlannerFood(rawFood, language),
      timesUsed: timesUsedByFoodId.get(rawFood.id) ?? 0,
    }))
  }

  /** Quantas vezes cada alimento aparece nos registros de consumo e nas dietas do usuário desde a data. */
  private async countFoodUsage(userId: string, usedSince: Date): Promise<Map<string, number>> {
    const [entryCounts, mealFoodCounts] = await Promise.all([
      this.db.nutritionEntry.groupBy({
        by: ["foodId"],
        where: { userId, consumedAt: { gte: usedSince } },
        _count: { _all: true },
      }),
      this.db.mealFood.groupBy({
        by: ["foodId"],
        where: { meal: { userId }, updatedAt: { gte: usedSince } },
        _count: { _all: true },
      }),
    ])

    const counts = new Map<string, number>()

    for (const { foodId, _count } of [...entryCounts, ...mealFoodCounts]) {
      counts.set(foodId, (counts.get(foodId) ?? 0) + _count._all)
    }

    return counts
  }
}
