import { BodyMeasurementLog } from "../entities/body-measurement-log.entity"
import { CreateBodyMeasurementLogInput } from "./types/create-body-measurement-log.type"
import { FindManyBodyMeasurementLogsByUserIdInput } from "./types/find-many-body-measurement-logs.type"
import {
  FindLatestBodyMeasurementLogInput,
  FindOneBodyMeasurementLogByDateInput,
} from "./types/find-one-body-measurement-log.type"

export abstract class BodyMeasurementLogRepository {
  abstract findOneByDate(input: FindOneBodyMeasurementLogByDateInput): Promise<BodyMeasurementLog | null>
  abstract findLatestByUserId(input: FindLatestBodyMeasurementLogInput): Promise<BodyMeasurementLog | null>
  abstract findManyByUserId(input: FindManyBodyMeasurementLogsByUserIdInput): Promise<BodyMeasurementLog[]>
  abstract create(input: CreateBodyMeasurementLogInput): Promise<BodyMeasurementLog>
}
