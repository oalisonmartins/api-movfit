import type { HydrationLog } from "src/modules/hydration/hydration-log/domain/entities/hydration-log.entity"
import { CreateHydrationLogInput } from "./types/create-hydration-log.type"
import { FindManyHydrationLogsInput } from "./types/find-many-hydration-logs.type"
import {
  FindOneByDateInput,
  FindOneByEntryInput,
  FindOneByIdInput,
  FindOneHydrationLogInput,
} from "./types/find-one-hydration-log.type"
import { MarkHydrationClimateNotifiedInput, UpdateHydrationLogGoalInput } from "./types/update-hydration-log-goal.type"

export abstract class HydrationLogRepository {
  abstract create(input: CreateHydrationLogInput): Promise<HydrationLog>
  abstract findOne(input: FindOneHydrationLogInput): Promise<HydrationLog | null>
  abstract findOneByDate(input: FindOneByDateInput): Promise<HydrationLog | null>
  abstract findOneByEntry(input: FindOneByEntryInput): Promise<HydrationLog | null>
  abstract findOneById(input: FindOneByIdInput): Promise<HydrationLog | null>
  abstract findMany(input: FindManyHydrationLogsInput): Promise<HydrationLog[] | null>
  abstract updateDailyGoal(input: UpdateHydrationLogGoalInput): Promise<HydrationLog>
  abstract markClimateNotified(input: MarkHydrationClimateNotifiedInput): Promise<void>
}
