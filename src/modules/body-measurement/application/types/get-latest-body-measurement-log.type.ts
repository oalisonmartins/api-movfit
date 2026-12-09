import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"

export interface GetLatestBodyMeasurementLogOutput {
  bodyMeasurementLog: BodyMeasurementLog
  unitSystem: UnitSystem
}
