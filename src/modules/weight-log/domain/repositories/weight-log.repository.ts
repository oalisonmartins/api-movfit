import { WeightLog } from "../entities/weight-log.entity"
import { FindLatestWeightLogByUserIdInput } from "./types/find-latest-weight-log-by-user-id.type"
import { FindManyWeightLogsByUserIdInput } from "./types/find-many-weight-logs-by-user-id.type"
import { UpsertWeightLogInput } from "./types/upsert-weight-log.type"

export abstract class WeightLogRepository {
  abstract findLatestByUserId(input: FindLatestWeightLogByUserIdInput): Promise<WeightLog | null>
  abstract findManyByUserId(input: FindManyWeightLogsByUserIdInput): Promise<WeightLog[]>
  abstract upsert(input: UpsertWeightLogInput): Promise<WeightLog>
}
