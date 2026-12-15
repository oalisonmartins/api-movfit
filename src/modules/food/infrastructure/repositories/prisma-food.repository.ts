import { Injectable } from "@nestjs/common"
import { Prisma, Food as PrismaFood } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { toCamelCase } from "src/shared/utils/case-converter.util"
import { ListFoodsInput } from "../../application/types/list-foods.type"
import { Food } from "../../domain/entities/food.entity"
import { CreateCatalogFoodInput } from "../../domain/repositories/types/create-catalog-food.type"
import { FindFoodByBarcodeInput } from "../../domain/repositories/types/find-food-by-barcode.type"
import { SaveSearchCatalogFoodsInput } from "../../domain/repositories/types/save-search-catalog-foods.type"
import { USDA_NAME_LANGUAGE } from "../constants/prisma-food.constant"
import { resolveNameWithFallback } from "../helpers/resolve-name-with-fallback.helper"
import { toSearchWords } from "../helpers/to-search-words.helper"
import { buildFoodSearchQuery } from "./queries/food-search.query"

@Injectable()
export class PrismaFoodRepository extends BaseRepository implements FoodRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(language: string, foodId: string): Promise<Food | null> {
    const rawFood = await this.db.food.findUnique({ where: { id: foodId } })

    if (!rawFood) {
      return null
    }

    return { ...rawFood, name: resolveNameWithFallback(rawFood, language) }
  }

  async findManyByIds(language: string, foodIds: string[]): Promise<Food[]> {
    const rawFoods = await this.db.food.findMany({
      where: { id: { in: foodIds } },
    })

    return rawFoods.map(rawFood => ({
      ...rawFood,
      name: resolveNameWithFallback(rawFood, language),
    }))
  }

  async findMany(language: string, input: ListFoodsInput): Promise<Food[]> {
    const searchWords = toSearchWords(input.name)
    const localizedNames = Prisma.sql`COALESCE(foods.name -> ${language}, foods.name -> ${USDA_NAME_LANGUAGE})`

    const query = buildFoodSearchQuery({
      language,
      usdaLanguage: USDA_NAME_LANGUAGE,
      localizedNames,
      searchWords,
      limit: input.limit ?? 10,
      offset: input.offset ?? 0,
    })

    const result = await this.db.$queryRaw<PrismaFood[]>(query)

    return result
      .map(row => toCamelCase<PrismaFood>(row))
      .map(food => ({ ...food, name: resolveNameWithFallback(food, language) }))
  }

  async saveSearchCatalogFoods({
    language,
    source,
    nameLanguage,
    items,
  }: SaveSearchCatalogFoodsInput): Promise<Food[]> {
    if (items.length === 0) {
      return []
    }

    await this.db.food.createMany({
      data: items.map(({ externalId, name, ...nutrition }) => ({
        skipDuplicates: true,
        name: { [nameLanguage]: name },
        source,
        externalId,
        ...nutrition,
      })),
    })

    const rawFoods = await this.db.food.findMany({
      where: {
        source,
        externalId: {
          in: items.map(item => item.externalId),
        },
      },
    })

    const rawFoodsByExternalId = new Map(rawFoods.map(rawFood => [rawFood.externalId, rawFood]))

    return items.flatMap(item => {
      const rawFood = rawFoodsByExternalId.get(item.externalId)
      return rawFood ? [{ ...rawFood, name: resolveNameWithFallback(rawFood, language) }] : []
    })
  }

  async findByBarcode({ language, barcodes }: FindFoodByBarcodeInput): Promise<Food | null> {
    if (barcodes.length === 0) {
      return null
    }

    const rawFood = await this.db.food.findFirst({
      where: {
        barcode: {
          in: barcodes,
        },
      },
      orderBy: { createdAt: "asc" },
    })

    if (!rawFood) {
      return null
    }

    return {
      ...rawFood,
      name: resolveNameWithFallback(rawFood, language),
    }
  }

  async createFromCatalog({
    language,
    source,
    barcode,
    names,
    servingSizeInGrams,
    ...nutrition
  }: CreateCatalogFoodInput): Promise<Food> {
    const servingPortion = servingSizeInGrams
      ? {
          create: {
            isDefault: true,
            unit: "SERVING" as const,
            source: "OPENFOODFACTS" as const,
            gramsPerUnit: servingSizeInGrams,
          },
        }
      : undefined

    const rawFood = await this.db.food.upsert({
      where: {
        source_barcode: { source, barcode },
      },
      create: {
        source,
        barcode,
        name: names,
        ...nutrition,
        portions: servingPortion,
      },
      update: {},
    })

    return {
      ...rawFood,
      name: resolveNameWithFallback(rawFood, language),
    }
  }
}
