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

const FALLBACK_NAME_LANGUAGES = ["en", "pt", "es"] as const

@Injectable()
export class PrismaFoodRepository extends BaseRepository implements FoodRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  private resolveName(food: PrismaFood, language: string): Food {
    const rawValue = (food.name as Record<string, string | string[]>)[language]

    const resolvedName = Array.isArray(rawValue) ? rawValue[0] : rawValue

    return {
      ...food,
      name: resolvedName ?? "",
    }
  }

  async findOne(language: string, foodId: string): Promise<Food | null> {
    const result = await this.db.$queryRaw<PrismaFood[]>`
      SELECT *
      FROM "foods"
      WHERE id = ${foodId}
        AND name ? ${language}
      LIMIT 1
    `

    const row = result[0]
    if (!row) return null

    const food = toCamelCase<PrismaFood>(row)
    return this.resolveName(food, language)
  }

  async findMany(language: string, input: ListFoodsInput): Promise<Food[]> {
    const result = await this.db.$queryRaw<PrismaFood[]>`
      SELECT *
      FROM "foods"
      WHERE name ? ${language}
        ${
          input.name
            ? Prisma.sql`AND EXISTS (
                SELECT 1
                FROM jsonb_array_elements_text(
                  CASE
                    WHEN jsonb_typeof(name -> ${language}) = 'array' THEN name -> ${language}
                    ELSE jsonb_build_array(name -> ${language})
                  END
                ) AS elem
                WHERE elem ILIKE ${`%${input.name}%`}
              )`
            : Prisma.empty
        }
      LIMIT ${input.limit}
      OFFSET ${input.offset}
    `

    return result
      .map(row => toCamelCase<PrismaFood>(row))
      .map(food => this.resolveName(food, language))
      .sort((a, b) => (a.name as string).localeCompare(b.name as string))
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

  async createFromCatalog({ language, source, barcode, names, ...nutrition }: CreateCatalogFoodInput): Promise<Food> {
    const rawFood = await this.db.food.upsert({
      where: { source_barcode: { source, barcode } },
      create: { source, barcode, name: names, ...nutrition },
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
