import {
  BodyMeasurementEntry as PrismaBodyMeasurementEntry,
  BodyMeasurementLog as PrismaBodyMeasurementLog,
} from "generated/prisma/client"
import { BodyMeasurementEntry } from "../../domain/entities/body-measurement-entry.entity"
import { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"

type RawBodyMeasurementLog = PrismaBodyMeasurementLog & {
  bodyMeasurementEntries: PrismaBodyMeasurementEntry[]
}

export class BodyMeasurementLogMapper {
  static toDomainEntry(rawBodyMeasurementEntry: PrismaBodyMeasurementEntry): BodyMeasurementEntry {
    return {
      ...rawBodyMeasurementEntry,
    }
  }

  static toDomain(rawBodyMeasurementLog: RawBodyMeasurementLog): BodyMeasurementLog {
    return {
      ...rawBodyMeasurementLog,
      bodyMeasurementEntries: rawBodyMeasurementLog.bodyMeasurementEntries.map(BodyMeasurementLogMapper.toDomainEntry),
    }
  }
}
