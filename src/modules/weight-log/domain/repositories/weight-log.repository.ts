import { WeightLog } from "generated/prisma/client"
import { WeightLog as WeightLogEntity } from "../entities/weight-log.entity"
import { CreateWeightLogInput } from "./types/create-weight-log.type"
import { FindLatestWeightLogByUserIdInput } from "./types/find-latest-weight-log-by-user-id.type"
import { FindManyWeightLogsByUserIdInput } from "./types/find-many-weight-logs-by-user-id.type"

export abstract class WeightLogRepository {
  abstract findLatestByUserId(input: FindLatestWeightLogByUserIdInput): Promise<WeightLog | null>
  abstract findManyByUserId(input: FindManyWeightLogsByUserIdInput): Promise<WeightLogEntity[]>
  abstract create(input: CreateWeightLogInput): Promise<WeightLog>
}
