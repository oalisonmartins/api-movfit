import type { HydrationLog } from "src/modules/hydration/hydration-log/domain/entities/hydration-log.entity"

export abstract class HydrationLogRepository {
  abstract create(userId: string, input: { dailyGoalInMl: number; date: Date }): Promise<HydrationLog>
  abstract findOne(userId: string, date?: Date): Promise<HydrationLog | null>
  abstract findMany(userId: string, from: Date, to: Date): Promise<HydrationLog[] | null>
}
