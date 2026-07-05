import { HydrationLog } from 'generated/prisma/client'
import { HydrationLogInclude } from 'generated/prisma/models'
import { HydrationLogWithEntries } from 'src/modules/hydration/hydration-log/application/types/log-with-entries.types'

export abstract class HydrationLogRepository {
  abstract create(
    userId: string,
    input: { dailyGoalInMl: number; date: Date },
  ): Promise<HydrationLog>
  abstract findOne(userId: string, date?: Date): Promise<HydrationLog | null>
  abstract findOneWith(
    userId: string,
    include: HydrationLogInclude,
    date?: Date,
  ): Promise<HydrationLogWithEntries | null>
  abstract findMany(userId: string, from: Date, to: Date): Promise<HydrationLogWithEntries[] | null>
}
