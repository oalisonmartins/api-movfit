import { WeightLog as PrismaWeightLog } from "generated/prisma/client"
import { WeightLog } from "../../domain/entities/weight-log.entity"

export class WeightLogMapper {
  static toDomain(rawWeightLog: PrismaWeightLog): WeightLog {
    return {
      id: rawWeightLog.id,
      weightInKg: rawWeightLog.weightInKg,
      date: rawWeightLog.date,
      userId: rawWeightLog.userId,
    }
  }
}
