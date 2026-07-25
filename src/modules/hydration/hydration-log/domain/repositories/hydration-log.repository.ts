import { HydrationLogWhereInput } from "generated/prisma/models"
import type { HydrationLog } from "src/modules/hydration/hydration-log/domain/entities/hydration-log.entity"

export abstract class HydrationLogRepository {
  abstract create(userId: string, input: { dailyGoalInMl: number; date: Date }): Promise<HydrationLog>
  abstract findOne(where: HydrationLogWhereInput): Promise<HydrationLog | null>
  abstract findMany(userId: string, from: Date, to: Date): Promise<HydrationLog[] | null>
}
