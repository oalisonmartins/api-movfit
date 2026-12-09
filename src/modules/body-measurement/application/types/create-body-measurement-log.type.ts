import type { BodyMeasurementSite } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"

export interface BodyMeasurementInput {
  site: BodyMeasurementSite
  value: number
}

export interface CreateBodyMeasurementLogInput {
  date?: Date
  measurements?: BodyMeasurementInput[]
}

export interface CreateBodyMeasurementLogOutput {
  bodyMeasurementLog: BodyMeasurementLog
  unitSystem: UnitSystem
}
