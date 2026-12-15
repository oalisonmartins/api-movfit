import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { GenericFoodRepository } from "../../domain/repositories/generic-food.repository"
import type { GenericFood, TacoVarietyFood } from "../../domain/repositories/types/generic-food.type"
import { NUTRITION_SELECT } from "../constants/prisma-generic-food.constants"
import { GenericFoodMapper } from "../mappers/generic-food.mapper"
import { LocalizedFoodNamesMapper } from "../mappers/localized-food-names.mapper"

@Injectable()
export class PrismaGenericFoodRepository extends BaseRepository implements GenericFoodRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findTACOVarieties(externalIds: string[]): Promise<TacoVarietyFood[]> {
    if (externalIds.length === 0) {
      return []
    }

    const rawFoods = await this.db.food.findMany({
      where: {
        source: "TACO",
        externalId: { in: externalIds },
      },
      select: {
        externalId: true,
        name: true,
        ...NUTRITION_SELECT,
      },
    })

    return rawFoods.flatMap(({ externalId, name, ...nutrition }) => {
      const ptName = LocalizedFoodNamesMapper.toLocalizedFoodNames(name).pt
      return externalId && ptName ? [{ externalId, name: ptName, ...nutrition }] : []
    })
  }

  async findAll(): Promise<GenericFood[]> {
    const rawFoods = await this.db.food.findMany({
      where: {
        source: "GENERIC",
      },
      select: {
        externalId: true,
        name: true,
        ...NUTRITION_SELECT,
      },
    })

    return rawFoods.flatMap(rawFood => {
      const genericFood = GenericFoodMapper.toGenericFood(rawFood)
      return genericFood ? [genericFood] : []
    })
  }

  async saveMany(foods: GenericFood[]): Promise<void> {
    if (foods.length === 0) return

    await this.prisma.$transaction(
      foods.map(({ externalId, names, ...nutrition }) => {
        const data = {
          name: GenericFoodMapper.toGenericFoodNamesJson(names),
          ...nutrition,
        }

        return this.prisma.food.upsert({
          where: {
            source_externalId: {
              source: "GENERIC",
              externalId,
            },
          },
          create: {
            source: "GENERIC",
            externalId,
            ...data,
          },
          update: {
            ...data,
            enrichmentVersion: 0,
          },
        })
      }),
    )
  }
}
