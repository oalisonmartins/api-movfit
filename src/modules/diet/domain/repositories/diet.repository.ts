import { Injectable } from "@nestjs/common"
import { DietWhereInput } from "generated/prisma/models"
import type { Pagination } from "src/shared/types/page.type"
import { Diet } from "../entities/diet.entity"
import { CreateDietInput } from "./types/create-diet.type"
import { UpdateDietInput } from "./types/update-diet.type"
import { UpdateDietPortionsInput } from "./types/update-diet-portions.type"

@Injectable()
export abstract class DietRepository {
  abstract create(input: CreateDietInput): Promise<Diet>
  abstract findOne(userId: string, where: Omit<DietWhereInput, "userId">): Promise<Diet | null>
  abstract findMany(userId: string, isActive?: boolean, page?: Pagination): Promise<Diet[]>
  abstract delete(userId: string, dietId: string): Promise<Diet>
  abstract update(userId: string, dietId: string, input: UpdateDietInput): Promise<Diet>
  /** Atualiza só as quantidades (e nutrientes) dos alimentos, sem recriar as refeições nem tocar no histórico. */
  abstract updatePortions(userId: string, dietId: string, input: UpdateDietPortionsInput): Promise<void>
  abstract activate(userId: string, dietId: string): Promise<void>
  abstract deactivate(userId: string, manyActiveDietsIds?: string[]): Promise<void>
}
