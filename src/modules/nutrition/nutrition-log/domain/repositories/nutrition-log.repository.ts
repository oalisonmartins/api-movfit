import { Injectable } from "@nestjs/common"
import { NutritionMacros } from "src/modules/nutrition/application/types/nutrition-macros.type"
import { NutritionLog } from "../entities/nutrition-log.entity"

@Injectable()
export abstract class NutritionLogRepository {
  abstract create(userId: string, date: Date, macros?: NutritionMacros): Promise<NutritionLog>
  abstract findOne(userId: string, date: Date): Promise<NutritionLog | null>
}
