import type { UpsertDailyStepCountsInput } from "./types/upsert-daily-step-counts.type"

export abstract class DailyStepCountRepository {
  abstract upsertMany(input: UpsertDailyStepCountsInput): Promise<void>
  abstract deleteAllByUserId(userId: string): Promise<void>
}
