import { Injectable } from "@nestjs/common"
import { Diet } from "generated/prisma/client"
import { DietUpdateInput, DietWhereInput } from "generated/prisma/models"
import { CreateDietRepositoryInput } from "src/modules/diet/application/types/create-diet.types"

@Injectable()
export abstract class DietRepository {
  abstract findOne(dietId: string, userId: string): Promise<Diet | null>
  abstract findOneByMealAndUserId(mealId: string, userId: string): Promise<Diet | null>
  abstract findOneWhere(where: DietWhereInput): Promise<Diet | null>
  abstract findMany(userId: string, isActive?: boolean): Promise<Diet[]>
  abstract create(input: CreateDietRepositoryInput): Promise<Diet>
  abstract delete(dietId: string, userId: string): Promise<Diet>
  abstract update(dietId: string, input: DietUpdateInput): Promise<Diet>
}
