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

const FALLBACK_NAME_LANGUAGES = ["en", "pt", "es"] as const
const USDA_NAME_LANGUAGE = "en"

const escapeLikePattern = (value: string) => value.replace(/[\\%_]/g, character => `\\${character}`)

const toSearchWords = (name: string | undefined): string[] =>
  (name ?? "").trim().split(/\s+/).filter(Boolean).map(escapeLikePattern)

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

    if (!rawFood) return null

    return { ...rawFood, name: this.resolveNameWithFallback(rawFood, language) }
  }

  async findManyByIds(language: string, foodIds: string[]): Promise<Food[]> {
    const rawFoods = await this.db.food.findMany({ where: { id: { in: foodIds } } })

    return rawFoods.map(rawFood => ({ ...rawFood, name: this.resolveNameWithFallback(rawFood, language) }))
  }

  async findMany(language: string, input: ListFoodsInput): Promise<Food[]> {
    const searchWords = toSearchWords(input.name)
    const localizedNames = Prisma.sql`COALESCE(foods.name -> ${language}, foods.name -> ${USDA_NAME_LANGUAGE})`
    const searchCondition = searchWords.length
      ? Prisma.sql`AND EXISTS (
          SELECT 1
          FROM jsonb_array_elements_text(
            CASE
              WHEN jsonb_typeof(${localizedNames}) = 'array' THEN ${localizedNames}
              ELSE jsonb_build_array(${localizedNames})
            END
          ) AS elem
          WHERE ${Prisma.join(
            searchWords.map(word => Prisma.sql`unaccent(elem) ILIKE unaccent(${`%${word}%`})`),
            " AND ",
          )}
        )`
      : Prisma.empty
    const relevanceRank = searchWords.length
      ? Prisma.sql`CASE WHEN unaccent(display.display_name) ILIKE unaccent(${`${searchWords[0]}%`}) THEN 0 ELSE 1 END,
          length(display.display_name),`
      : Prisma.empty

    const result = await this.db.$queryRaw<PrismaFood[]>`
      SELECT foods.*
      FROM "foods" AS foods
      CROSS JOIN LATERAL (
        SELECT CASE
          WHEN jsonb_typeof(${localizedNames}) = 'array' THEN ${localizedNames} ->> 0
          ELSE ${localizedNames} #>> '{}'
        END AS display_name
      ) AS display
      WHERE (foods.name ? ${language} OR (foods.source = 'USDA' AND foods.name ? ${USDA_NAME_LANGUAGE}))
        AND foods.is_hidden = false
        ${searchCondition}
      ORDER BY
        CASE WHEN foods.name ? ${language} THEN 0 ELSE 1 END,
        ${relevanceRank}
        display.display_name
      LIMIT ${input.limit}
      OFFSET ${input.offset}
    `

    return result
      .map(row => toCamelCase<PrismaFood>(row))
      .map(food => ({ ...food, name: this.resolveNameWithFallback(food, language) }))
  }

  async saveSearchCatalogFoods({
    language,
    source,
    nameLanguage,
    items,
  }: SaveSearchCatalogFoodsInput): Promise<Food[]> {
    if (items.length === 0) return []

    await this.db.food.createMany({
      data: items.map(({ externalId, name, ...nutrition }) => ({
        source,
        externalId,
        name: { [nameLanguage]: name },
        ...nutrition,
      })),
      skipDuplicates: true,
    })

    const rawFoods = await this.db.food.findMany({
      where: { source, externalId: { in: items.map(item => item.externalId) } },
    })
    const rawFoodsByExternalId = new Map(rawFoods.map(rawFood => [rawFood.externalId, rawFood]))

    return items.flatMap(item => {
      const rawFood = rawFoodsByExternalId.get(item.externalId)

      return rawFood ? [{ ...rawFood, name: this.resolveNameWithFallback(rawFood, language) }] : []
    })
  }

  async findByBarcode({ language, barcodes }: FindFoodByBarcodeInput): Promise<Food | null> {
    if (barcodes.length === 0) return null

    const rawFood = await this.db.food.findFirst({
      where: { barcode: { in: barcodes } },
      orderBy: { createdAt: "asc" },
    })

    if (!rawFood) return null

    return { ...rawFood, name: this.resolveNameWithFallback(rawFood, language) }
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
            unit: "SERVING" as const,
            gramsPerUnit: servingSizeInGrams,
            isDefault: true,
            source: "OPENFOODFACTS" as const,
          },
        }
      : undefined

    const rawFood = await this.db.food.upsert({
      where: { source_barcode: { source, barcode } },
      create: { source, barcode, name: names, ...nutrition, portions: servingPortion },
      update: {},
    })

    return { ...rawFood, name: this.resolveNameWithFallback(rawFood, language) }
  }

  private resolveNameWithFallback(food: PrismaFood, language: string): string {
    const names = food.name

    if (names === null || typeof names !== "object" || Array.isArray(names)) return ""

    for (const candidateLanguage of [language, ...FALLBACK_NAME_LANGUAGES]) {
      const rawValue = names[candidateLanguage]
      const resolvedName = Array.isArray(rawValue) ? rawValue[0] : rawValue

      if (typeof resolvedName === "string" && resolvedName.length > 0) return resolvedName
    }

    return ""
  }
}
