import { WeightLog } from "generated/prisma/client"
import { CreateWeightLogInput } from "./types/create-weight-log.type"
import { FindLatestWeightLogByUserIdInput } from "./types/find-latest-weight-log-by-user-id.type"

export abstract class WeightLogRepository {
  abstract findLatestByUserId(input: FindLatestWeightLogByUserIdInput): Promise<WeightLog | null>
  abstract create(input: CreateWeightLogInput): Promise<WeightLog>
}
