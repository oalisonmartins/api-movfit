import { Injectable } from "@nestjs/common"
import { Food as PrismaFood } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { SearchFoodInput } from "../../application/types/search-food.types"
import { Food } from "../../domain/entities/food.entity"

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

    const food = result[0]
    if (!food) return null

    return this.resolveName(food, language)
  }

  async findMany(language: string, input: SearchFoodInput): Promise<Food[]> {
    const result = await this.db.$queryRaw<PrismaFood[]>`
    SELECT *
    FROM "foods"
    WHERE EXISTS (
      SELECT 1
      FROM jsonb_array_elements_text(
        CASE
          WHEN jsonb_typeof(name -> ${language}) = 'array' THEN name -> ${language}
          ELSE jsonb_build_array(name -> ${language})
        END
      ) AS elem
      WHERE elem ILIKE ${`%${input.name}%`}
    )
    ORDER BY name ->> ${language} ASC
    LIMIT ${input.limit}
    OFFSET ${input.offset}
    `

    return result.map(food => this.resolveName(food, language))
  }
}
